import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('⚠️  DATABASE_URL no está definido en el archivo .env');
}

// Neon compatible client
export const client = postgres(connectionString || '', {
  prepare: false, // Required for Neon transaction connection pooling & optimal serverless performance
});

export const db = drizzle(client, { schema });
