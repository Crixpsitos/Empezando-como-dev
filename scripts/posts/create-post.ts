import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { CreatePostInput } from "../../src/domain/posts/post";
import { getAdminDatabaseConnection } from "./admin-connection";
import { MongoosePostWriter } from "./mongoose-post.writer";

const inputPath = process.argv[2];

if (!inputPath) {
  throw new Error("Uso: pnpm posts:create <ruta-del-post.json>");
}

const rawPost = JSON.parse(
  await readFile(resolve(inputPath), "utf8"),
) as Omit<CreatePostInput, "publishedAt"> & { publishedAt: string };

const publishedAt = new Date(rawPost.publishedAt);
if (Number.isNaN(publishedAt.getTime())) {
  throw new Error("publishedAt debe ser una fecha ISO válida");
}

const connection = await getAdminDatabaseConnection();

try {
  const writer = new MongoosePostWriter(connection);
  const post = await writer.create({ ...rawPost, publishedAt });
  console.log(`Post creado: ${post.slug} (${post.id})`);
} finally {
  await connection.close();
}