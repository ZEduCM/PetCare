import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

// Cria as tabelas e os dados de demonstração. Pode ser executado mais de uma vez.
const files = ["schema.sql", "seed.sql"];

const client = new pg.Client({
  connectionString: process.env.DATABASE_URI,
  ssl:
    process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
});

await client.connect();
try {
  for (const file of files) {
    const sql = await readFile(
      new URL(`../src/database/${file}`, import.meta.url),
      "utf8",
    );
    await client.query(sql);
    console.log(`${file} aplicado.`);
  }
} finally {
  await client.end();
}

// Bucket público das fotos dos pets (mesmo nome de PET_PHOTOS_BUCKET em
// src/repositories/pet-photos/supabase-pet-photo-storage.ts).
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.storage.createBucket("pet-photos", {
    public: true,
    // Igual a PetPhoto.MAX_BYTES (2 MiB), em bytes: "2MB" seriam 2.000.000.
    fileSizeLimit: 2 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });
  const alreadyExists =
    error?.status === 409 ||
    error?.code === "ResourceAlreadyExists" ||
    /already exists/i.test(error?.message ?? "");
  if (error && !alreadyExists) throw error;
  console.log(error ? "Bucket pet-photos já existia." : "Bucket pet-photos criado.");
} else {
  console.log("Sem SUPABASE_URL e SUPABASE_SECRET_KEY: bucket de fotos não verificado.");
}
