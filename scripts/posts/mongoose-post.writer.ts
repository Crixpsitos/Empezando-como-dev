import type { Connection } from "mongoose";
import type { CreatePostInput, Post } from "../../src/domain/posts/post";
import {
  getPostModel,
  type PostPersistence,
} from "../../src/infrastructure/database/models/post.model";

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

export class MongoosePostWriter {
  private readonly postModel;

  constructor(connection: Connection) {
    this.postModel = getPostModel(connection);
  }

  async create(input: CreatePostInput): Promise<Post> {
    const document = await this.postModel.create(input);
    return mapPost(document.toObject());
  }
}