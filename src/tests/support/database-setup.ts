import { afterAll, beforeEach, inject } from "vitest";

process.env.DATABASE_URI = inject("databaseUrl");
process.env.DATABASE_SSL = "false";
// Fotos gravadas no banco de teste, sem Supabase.
process.env.PET_PHOTOS_INLINE = "true";

const { pool } = await import("@/database/db");

beforeEach(async () => {
  await pool.query("TRUNCATE users, sessions, pets, appointments CASCADE");
});

afterAll(async () => {
  await pool.end();
});
