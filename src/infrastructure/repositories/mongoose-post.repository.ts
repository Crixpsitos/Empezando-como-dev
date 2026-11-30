import { Types, type Connection, type QueryFilter } from "mongoose";
import type {
  Post,
  PostPage,
  PostPageOptions,
  VideoPost,
  VideoPostPage,
} from "../../domain/posts/post";
import type { PostRepository } from "../../domain/posts/post-repository";
import {
  getPostModel,
  type PostPersistence,
} from "../database/models/post.model";

const DEFAULT_PAGE_SIZE = 6;
const MAX_PAGE_SIZE = 24;

interface PostCursor {
  id: string;
  publishedAt: string;
}

const mapPost = (post: PostPersistence): Post => ({
  id: post._id.toString(),
  slug: post.slug,
  title: post.title,
  description: post.description,
  format: post.format,
  status: post.status,
  visibility: post.visibility,
  featured: post.featured ?? false,
  tags: post.tags,
  cover: post.cover,
  metadata: post.metadata,
  publishedAt: new Date(post.publishedAt),
  createdAt: new Date(post.createdAt),
  updatedAt: new Date(post.updatedAt),
});

const mapVideoPost = (post: PostPersistence): VideoPost => {
  if (post.format !== "video" || !post.metadata?.videoTime) {
    throw new Error(`El post ${post._id.toString()} no es un video válido`);
  }

  return {
    ...mapPost(post),
    format: "video",
    metadata: {
      ...post.metadata,
      videoTime: post.metadata.videoTime,
    },
  };
};

const encodeCursor = (post: Pick<Post, "id" | "publishedAt">) =>
  Buffer.from(
    JSON.stringify({
      id: post.id,
      publishedAt: post.publishedAt.toISOString(),
    }),
  ).toString("base64url");

const decodeCursor = (cursor: string): PostCursor => {
  try {
    const decoded = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8"),
    ) as Partial<PostCursor>;

    if (
      !decoded.id ||
      !Types.ObjectId.isValid(decoded.id) ||
      !decoded.publishedAt ||
      Number.isNaN(Date.parse(decoded.publishedAt))
    ) {
      throw new Error();
    }

    return { id: decoded.id, publishedAt: decoded.publishedAt };
  } catch {
    throw new Error("El cursor de paginación no es válido");
  }
};

const normalizePageSize = (limit = DEFAULT_PAGE_SIZE) =>
  Math.min(Math.max(Math.trunc(limit), 1), MAX_PAGE_SIZE);

export class MongoosePostRepository implements PostRepository {
  private readonly postModel;

  constructor(connection: Connection) {
    this.postModel = getPostModel(connection);
  }

  async findFeaturedPublished(): Promise<Post | null> {
    const document = await this.postModel
      .findOne({
        visibility: "published",
        featured: true,
        publishedAt: { $lte: new Date() },
      })
      .sort({ publishedAt: -1, _id: -1 })
      .lean<PostPersistence>()
      .exec();

    return document ? mapPost(document) : null;
  }

  async findPublishedVideos(
    options: PostPageOptions = {},
  ): Promise<VideoPostPage> {
    const limit = normalizePageSize(options.limit);
    const filter: QueryFilter<PostPersistence> = {
      visibility: "published",
      publishedAt: { $lte: new Date() },
      format: "video",
      "metadata.videoTime": { $exists: true, $ne: "" },
    };

    if (options.cursor) {
      const cursor = decodeCursor(options.cursor);
      const publishedAt = new Date(cursor.publishedAt);

      filter.$or = [
        { publishedAt: { $lt: publishedAt } },
        { publishedAt, _id: { $lt: new Types.ObjectId(cursor.id) } },
      ];
    }

    const documents = await this.postModel
      .find(filter)
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean<PostPersistence[]>()
      .exec();

    const hasNextPage = documents.length > limit;
    const items = documents.slice(0, limit).map(mapVideoPost);

    return {
      items,
      nextCursor: hasNextPage ? encodeCursor(items.at(-1)!) : null,
    };
  }

  async findPublishedPage(options: PostPageOptions = {}): Promise<PostPage> {
    const limit = normalizePageSize(options.limit);
    const filter: QueryFilter<PostPersistence> = {
      visibility: "published",
      publishedAt: { $lte: new Date() },
    };

    if (options.cursor) {
      const cursor = decodeCursor(options.cursor);
      const publishedAt = new Date(cursor.publishedAt);

      filter.$or = [
        { publishedAt: { $lt: publishedAt } },
        { publishedAt, _id: { $lt: new Types.ObjectId(cursor.id) } },
      ];
    }

    const documents = await this.postModel
      .find(filter)
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean<PostPersistence[]>()
      .exec();

    const hasNextPage = documents.length > limit;
    const items = documents.slice(0, limit).map(mapPost);

    return {
      items,
      nextCursor: hasNextPage ? encodeCursor(items.at(-1)!) : null,
    };
  }

  async findPublishedBySlug(slug: string): Promise<Post | null> {
    const document = await this.postModel
      .findOne({
        slug,
        visibility: "published",
        publishedAt: { $lte: new Date() },
      })
      .lean<PostPersistence>()
      .exec();

    return document ? mapPost(document) : null;
  }
}
