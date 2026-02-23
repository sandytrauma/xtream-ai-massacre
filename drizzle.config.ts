import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Load environment variables from .env.local
config({ path: '.env.local' });

export default defineConfig({
  schema: './db/schema.ts',      // Path to your schema file
  out: './drizzle',             // Where migration files will be stored
  dialect: 'postgresql',        // We're using Postgres (Neon)
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,                // Prints all SQL statements to console
  strict: true,                 // Ensures your DB and Schema are perfectly synced
});