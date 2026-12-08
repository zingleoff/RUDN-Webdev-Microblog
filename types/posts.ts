export type Author = {
  id: number;
  displayName: string;
};

export type Post = {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
};

export type PostSort = "new" | "old" | "title";

export type PostListQuery = {
  authorId?: number;
  q?: string;
  sort: PostSort;
  limit: number;
  offset: number | null;
};

export type CreatePostInput = {
  title: string;
  body: string;
  authorId: number;
};

export type UpdatePostInput = {
  title?: string;
  body?: string;
};
