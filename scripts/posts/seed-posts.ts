import type { CreatePostInput } from "../../src/domain/posts/post";
import { getPostModel } from "../../src/infrastructure/database/models/post.model";
import { getAdminDatabaseConnection } from "./admin-connection";
import { MongoosePostWriter } from "./mongoose-post.writer";

const posts = [
  {
    slug: "astro-ssr-server-islands",
    title: "Aprendiendo Astro",
    description: "Cómo funcionan SSR y Server Islands para construir páginas rápidas con contenido dinámico.",
    format: "article",
    status: "guide",
    visibility: "published",
    featured: true,
    tags: ["Astro", "SSR", "Islands", "TypeScript"],
    cover: {
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
      title: "SSR & ISLANDS",
      subtitle: "// intentando entender Astro",
    },
    metadata: { readingTime: "5 min de lectura" },
    publishedAt: new Date("2026-09-20T10:00:00Z"),
  },
  {
    slug: "por-que-typescript",
    title: "¿Por qué TypeScript?",
    description: "Mis razones para dejar de pelear contra el tipado estático y abrazar el compilador.",
    format: "video",
    status: "learning",
    visibility: "published",
    tags: ["TypeScript", "JavaScript"],
    cover: {
      image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=85",
    },
    metadata: { videoTime: "12 min de video" },
    publishedAt: new Date("2026-09-18T16:00:00Z"),
  },
  {
    slug: "firebase-enterprise-con-mongoose",
    title: "Firebase Enterprise con Mongoose",
    description: "Conectando Firestore con compatibilidad MongoDB sin perder tipos ni separar de más.",
    format: "article",
    status: "project",
    visibility: "published",
    tags: ["Firebase", "MongoDB", "Mongoose"],
    cover: {
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=85",
    },
    metadata: { readingTime: "8 min de lectura" },
    publishedAt: new Date("2026-09-15T09:30:00Z"),
  },
  {
    slug: "componentes-astro-reutilizables",
    title: "Componentes Astro reutilizables",
    description: "Patrones sencillos para mantener una interfaz consistente sin crear abstracciones innecesarias.",
    format: "mixed",
    status: "guide",
    visibility: "published",
    tags: ["Astro", "UI", "Tailwind CSS"],
    cover: {
      image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=85",
    },
    metadata: { readingTime: "7 min de lectura", videoTime: "9 min de video" },
    publishedAt: new Date("2026-09-12T14:00:00Z"),
  },
] satisfies CreatePostInput[];

const connection = await getAdminDatabaseConnection();

try {
  const writer = new MongoosePostWriter(connection);
  const postModel = getPostModel(connection);

  for (const post of posts) {
    const exists = await postModel.exists({ slug: post.slug });
    if (exists) {
      console.log(`Omitido (ya existe): ${post.slug}`);
      continue;
    }

    const created = await writer.create(post);
    console.log(`Creado: ${created.slug}`);
  }
} finally {
  await connection.close();
}