import 'reflect-metadata';
import AppDataSource from '../../../ormconfig';
import { seedInitialAdmin } from './admin.seed';

/** Run manually only after the database schema is ready. No migration runs here. */
async function runSeeds() {
  await AppDataSource.initialize();
  try {
    const result = await seedInitialAdmin(AppDataSource);
    console.log(
      result === 'created'
        ? '[Seed] Đã tạo admin đầu tiên.'
        : '[Seed] Đã có admin hoạt động; giữ nguyên tài khoản.',
    );
  } finally {
    await AppDataSource.destroy();
  }
}

runSeeds().catch(() => {
  // Never print a database error containing SQL parameters or bootstrap credentials.
  console.error(
    '[Seed] Không tạo được admin. Kiểm tra schema DB, CA certificate và BOOTSTRAP_ADMIN_*; không ghi secret vào log.',
  );
  process.exitCode = 1;
});
