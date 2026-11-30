import { getPostModel } from "../../src/infrastructure/database/models/post.model";
import { getAdminDatabaseConnection } from "./admin-connection";

const slug = process.argv[2];

if (!slug) {
  throw new Error("Uso: pnpm posts:feature <slug>");
}

const connection = await getAdminDatabaseConnection();

try {
  const postModel = getPostModel(connection);
  const targetExists = await postModel.exists({ slug });

  if (!targetExists) {
    throw new Error(`No existe un post con el slug: ${slug}`);
  }

  await postModel.bulkWrite([
    {
      updateMany: {
        filter: { featured: true },
        update: { $set: { featured: false } },
      },
    },
    {
      updateOne: {
        filter: { slug },
        update: { $set: { featured: true } },
      },
    },
  ]);

  console.log(`Post destacado: ${slug}`);
} finally {
  await connection.close();
}