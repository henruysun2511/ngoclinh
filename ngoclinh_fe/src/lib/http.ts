import axios from 'axios';
import { env } from '@/config/env';
export const http = axios.create({
  baseURL: env.API_URL,
  timeout: 20_000,
  withCredentials: true,
});
