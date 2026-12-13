import { createHash, randomBytes } from 'crypto';

export const tokenHash = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

export const randomToken = (): string => randomBytes(32).toString('hex');
