export const POST_FORMATS = ["article", "video", "mixed"] as const;
export const POST_STATUSES = ["learning", "guide", "project"] as const;
export const POST_VISIBILITIES = ["draft", "published"] as const;

export type PostFormat = (typeof POST_FORMATS)[number];
export type PostStatus = (typeof POST_STATUSES)[number];
export type PostVisibility = (typeof POST_VISIBILITIES)[number];

export interface PostCover {
  image: string;
  title?: string;
  subtitle?: string;
}

export interface PostMetadata {
  readingTime?: string;
  videoTime?: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  format: PostFormat;
  status: PostStatus;
  visibility: PostVisibility;
  featured: boolean;
  tags: string[];
  cover: PostCover;
  metadata?: PostMetadata;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type VideoPost = Omit<Post, "cover" | "format" | "metadata"> & {
  format: "video";
  cover: Omit<PostCover, "image"> & {
    image?: string;
  };
  metadata: PostMetadata & {
    videoTime: string;
  };
};

export type CreatePostInput = Omit<
  Post,
  "id" | "createdAt" | "updatedAt" | "featured"
> & {
  featured?: boolean;
};

export interface PostPage {
  items: Post[];
  nextCursor: string | null;
}

export interface VideoPostPage {
  items: VideoPost[];
  nextCursor: string | null;
}

export interface PostPageOptions {
  limit?: number;
  cursor?: string;
}