import { getPostModel } from "../../src/infrastructure/database/models/post.model";
import { getAdminDatabaseConnection } from "./admin-connection";

const connection = await getAdminDatabaseConnection();

try {
  const collection = getPostModel(connection).collection;

  await collection.createIndex(
    { slug: 1 },
    { name: "posts_slug_unique", unique: true },
  );
  await collection.createIndex(
    { visibility: 1, publishedAt: -1, _id: -1 },
    { name: "posts_published_pagination" },
  );
  await collection.createIndex(
    { visibility: 1, featured: 1, publishedAt: -1 },
    { name: "posts_featured_published" },
  );

  console.log("Índices de Posts creados correctamente");
} finally {
  await connection.close();
}