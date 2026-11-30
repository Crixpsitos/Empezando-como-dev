import type { Post, PostPage, PostPageOptions, VideoPostPage } from "./post";

export interface PostRepository {
  findPublishedPage(options?: PostPageOptions): Promise<PostPage>;
  findFeaturedPublished(): Promise<Post | null>;
  findPublishedVideos(options?: PostPageOptions): Promise<VideoPostPage>;
  findPublishedBySlug(slug: string): Promise<Post | null>;
}