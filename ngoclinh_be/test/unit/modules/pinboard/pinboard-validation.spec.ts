import 'reflect-metadata';
import { randomUUID } from 'crypto';
import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { SavePinboardDto } from '@/modules/pinboard/dto/pinboard.dto';
const item = () => ({
  id: randomUUID(),
  type: 'note',
  x: 50,
  y: 80,
  w: 238,
  h: 220,
  rot: 0,
  color: '#fff0a9',
  attColor: '#e88ec6',
  attachment: 'bow',
  paper: 'lined',
  font: 'normal',
  title: 'Ghi chú',
  text: 'Nội dung',
  date: '',
  caption: '',
  image: '',
  checks: [],
});
const input = () => ({
  row_version: 0,
  request_id: randomUUID(),
  board: { bg: 'dots', items: [item()] },
});
const validate = (value: unknown) =>
  createValidationPipe().transform(value, {
    type: 'body',
    metatype: SavePinboardDto,
  });
describe('Pinboard request validation', () => {
  it('accepts notes and nested checklist values', async () => {
    const value = input();
    value.board.items[0].checks = [{ text: 'A', done: true }] as never[];
    expect(await validate(value)).toBeInstanceOf(SavePinboardDto);
  });
  it.each([
    (v: ReturnType<typeof input>) => {
      v.board.items[0].w = 144;
    },
    (v: ReturnType<typeof input>) => {
      v.board.items[0].rot = Infinity;
    },
    (v: ReturnType<typeof input>) => {
      v.board.items[0].attachment = 'script';
    },
    (v: ReturnType<typeof input>) => {
      v.board.items.push(v.board.items[0]);
    },
    (v: ReturnType<typeof input>) => {
      v.board.items = Array.from({ length: 151 }, () => item());
    },
    (v: ReturnType<typeof input>) => {
      Object.assign(v, { user_id: randomUUID() });
    },
    (v: ReturnType<typeof input>) => {
      v.board.items[0].checks = [{ text: 'x', done: 'false' }] as never[];
    },
  ])('rejects invalid or injected data', async (mutate) => {
    const value = input();
    mutate(value);
    await expect(validate(value)).rejects.toThrow();
  });
});
