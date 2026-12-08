import type { Author } from "./posts.ts";

export type Comment = {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
};

export type CreateCommentInput = {
  body: string;
  authorId: number;
};

export type UpdateCommentInput = {
  body: string;
};
