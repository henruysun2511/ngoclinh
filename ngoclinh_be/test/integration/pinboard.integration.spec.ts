import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import { AppConfig } from '@/config/app.config';
import { CreatePinboards1797180000000 } from '@/database/migrations/1797180000000-CreatePinboards';
import { Pinboard } from '@/modules/pinboard/entities/pinboard.entity';
import { PinboardImage } from '@/modules/pinboard/entities/pinboard-image.entity';
import { PinboardService } from '@/modules/pinboard/services/pinboard.service';
import { StorageService } from '@/infrastructures/storage/storage.service';
import { SavePinboardDto } from '@/modules/pinboard/dto/pinboard.dto';
dotenv.config();
jest.setTimeout(45000);
const databaseDescribe =
  process.env.RUN_PINBOARD_DB_TESTS === '1' ? describe : describe.skip;
databaseDescribe(
  'Pinboard PostgreSQL persistence in an isolated schema',
  () => {
    const schema = `pinboard_verify_${randomUUID().replace(/-/g, '')}`;
    const owner = randomUUID(),
      other = randomUUID();
    let admin: DataSource, db: DataSource, service: PinboardService;
    const storage = {
      uploadImage: jest.fn(async () => ({
        key: 'test/key',
        url: 'https://images.example.com/photo.jpg',
      })),
      deleteImage: jest.fn(),
    };
    const request = (version = 0): SavePinboardDto => ({
      request_id: randomUUID(),
      row_version: version,
      board: {
        bg: 'dots',
        items: [
          {
            id: randomUUID(),
            type: 'note',
            x: 55,
            y: 85,
            w: 238,
            h: 220,
            rot: 3,
            color: '#fff0a9',
            attColor: '#e88ec6',
            attachment: 'bow',
            paper: 'lined',
            font: 'normal',
            title: 'Test pinboard',
            text: 'Persisted content',
            checks: [],
            date: '',
            image: '',
            caption: '',
          },
        ],
      },
    });
    beforeAll(async () => {
      const connection = {
        type: 'postgres' as const,
        host: AppConfig.DB_HOST,
        port: AppConfig.DB_PORT,
        database: AppConfig.DB_NAME,
        username: AppConfig.DB_USER,
        password: AppConfig.DB_PASS,
        ssl: AppConfig.DB_SSL_OPTIONS,
        logging: false as const,
      };
      admin = await new DataSource(connection).initialize();
      if (!/^pinboard_verify_[a-f0-9]{32}$/.test(schema))
        throw Error('Invalid namespace');
      await admin.query(`CREATE SCHEMA "${schema}"`);
      await admin.query(`CREATE TABLE "${schema}".users(id uuid PRIMARY KEY)`);
      db = await new DataSource({
        ...connection,
        schema,
        entities: [Pinboard, PinboardImage],
      }).initialize();
      const runner = db.createQueryRunner();
      await runner.connect();
      try {
        await runner.startTransaction();
        await runner.query(`SET LOCAL search_path TO "${schema}",public`);
        if (
          (await runner.query('SELECT current_schema() AS name'))[0].name !==
          schema
        )
          throw Error('Wrong test schema');
        await new CreatePinboards1797180000000().up(runner);
        await runner.commitTransaction();
      } catch (error) {
        if (runner.isTransactionActive) await runner.rollbackTransaction();
        throw error;
      } finally {
        await runner.release();
      }
      await db.query(`INSERT INTO "${schema}".users(id) VALUES($1),($2)`, [
        owner,
        other,
      ]);
      service = new PinboardService(db, storage as unknown as StorageService);
    }, 60000);
    afterAll(async () => {
      if (db?.isInitialized) await db.destroy();
      if (admin?.isInitialized) {
        if (/^pinboard_verify_[a-f0-9]{32}$/.test(schema))
          await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
        await admin.destroy();
      }
    }, 30000);
    it('starts empty and persists content, positions and decoration for the owner', async () => {
      expect(await service.get(owner)).toMatchObject({
        row_version: 0,
        board: { bg: 'dots', items: [] },
      });
      const saved = await service.save(owner, request());
      expect(saved.row_version).toBe(1);
      expect((await service.get(owner)).board.items[0]).toMatchObject({
        text: 'Persisted content',
        rot: 3,
        attachment: 'bow',
      });
      expect((await service.get(other)).board.items).toEqual([]);
    });
    it('deduplicates retries and prevents stale updates and request reuse', async () => {
      const previous = await service.get(owner),
        dto = request(previous.row_version);
      const [a, b] = await Promise.all([
        service.save(owner, dto),
        service.save(owner, dto),
      ]);
      expect(a.row_version).toBe(previous.row_version + 1);
      expect(b.row_version).toBe(a.row_version);
      await expect(
        service.save(owner, { ...dto, request_id: randomUUID() }),
      ).rejects.toMatchObject({ code: 'PINBOARD_VERSION_CONFLICT' });
      await expect(
        service.save(owner, {
          ...dto,
          row_version: a.row_version,
          board: { bg: 'mint', items: [] },
        }),
      ).rejects.toMatchObject({ code: 'PINBOARD_VERSION_CONFLICT' });
    });
    it('allows only one of two devices to save the same version', async () => {
      const v = (await service.get(owner)).row_version;
      const results = await Promise.allSettled([
        service.save(owner, request(v)),
        service.save(owner, request(v)),
      ]);
      expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
      expect((await service.get(owner)).row_version).toBe(v + 1);
    });
    it('uploads image metadata and rejects another owner image and spoofed uploads', async () => {
      const image = await service.upload(owner, {
        buffer: Buffer.from([0xff, 0xd8, 0xff]),
        mimetype: 'image/jpeg',
        size: 3,
      } as Express.Multer.File);
      const dto = request((await service.get(owner)).row_version);
      dto.board.items[0] = {
        ...dto.board.items[0],
        type: 'photo',
        image_id: image.id,
        image: 'https://untrusted.example/override',
      };
      const saved = await service.save(owner, dto);
      expect(saved.board.items[0].image).toBe(
        'https://images.example.com/photo.jpg',
      );
      await expect(
        service.save(other, {
          ...dto,
          row_version: 0,
          request_id: randomUUID(),
        }),
      ).rejects.toThrow('Ảnh không tồn tại');
      await expect(
        service.upload(owner, {
          buffer: Buffer.from('<svg/>'),
          mimetype: 'image/jpeg',
          size: 6,
        } as Express.Multer.File),
      ).rejects.toThrow();
    });
    it('rejects off-board geometry without changing the saved version', async () => {
      const version = (await service.get(owner)).row_version,
        dto = request(version);
      dto.board.items[0].x = 1100;
      await expect(service.save(owner, dto)).rejects.toThrow(
        'Giấy phải nằm trong bảng',
      );
      expect((await service.get(owner)).row_version).toBe(version);
    });
  },
);
