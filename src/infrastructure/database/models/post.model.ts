import {
  Schema,
  type Connection,
  type Model,
  type Types,
} from "mongoose";
import {
  POST_FORMATS,
  POST_STATUSES,
  POST_VISIBILITIES,
  type PostFormat,
  type PostStatus,
  type PostVisibility,
} from "../../../domain/posts/post";

export interface PostPersistence {
  _id: Types.ObjectId;
  slug: string;
  title: string;
  description: string;
  format: PostFormat;
  status: PostStatus;
  visibility: PostVisibility;
  featured?: boolean;
  tags: string[];
  cover: {
    image: string;
    title?: string;
    subtitle?: string;
  };
  metadata?: {
    readingTime?: string;
    videoTime?: string;
  };
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const coverSchema = new Schema<PostPersistence["cover"]>(
  {
    image: { type: String, required: true, trim: true },
    title: { type: String, trim: true },
    subtitle: { type: String, trim: true },
  },
  { _id: false },
);

const metadataSchema = new Schema<NonNullable<PostPersistence["metadata"]>>(
  {
    readingTime: { type: String, trim: true },
    videoTime: { type: String, trim: true },
  },
  { _id: false },
);

const postSchema = new Schema<PostPersistence>(
  {
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    format: { type: String, enum: POST_FORMATS, required: true },
    status: { type: String, enum: POST_STATUSES, required: true },
    visibility: { type: String, enum: POST_VISIBILITIES, required: true },
    featured: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
    cover: { type: coverSchema, required: true },
    metadata: { type: metadataSchema },
    publishedAt: { type: Date, required: true },
  },
  {
    autoCreate: false,
    autoIndex: false,
    collection: "Posts",
    timestamps: true,
    versionKey: false,
  },
);

postSchema.index({ slug: 1 }, { unique: true });
postSchema.index({ visibility: 1, publishedAt: -1, _id: -1 });
postSchema.index({ visibility: 1, featured: 1, publishedAt: -1 });

export const getPostModel = (connection: Connection): Model<PostPersistence> =>
  (connection.models.Post as Model<PostPersistence> | undefined) ??
  connection.model<PostPersistence>("Post", postSchema);