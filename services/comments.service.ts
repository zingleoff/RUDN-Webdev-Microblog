import * as commentsRepository from "../repositories/comments.repository.ts";
import * as postsService from "./posts.service.ts";
import * as usersService from "./users.service.ts";
import { NotFoundError } from "../types/errors.ts";
import type {
  Comment,
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/comments.ts";

export async function listComments(postId: number): Promise<Comment[]> {
  await postsService.requirePost(postId);
  return commentsRepository.listComments(postId);
}

export async function createComment(
  postId: number,
  input: CreateCommentInput,
): Promise<Comment> {
  await postsService.requirePost(postId);
  await usersService.requireAuthor(input.authorId);
  return commentsRepository.insertComment(postId, input);
}

export async function updateComment(
  id: number,
  input: UpdateCommentInput,
): Promise<Comment> {
  const comment = await commentsRepository.updateComment(id, input);

  if (comment === null) {
    throw new NotFoundError("Comment not found");
  }

  return comment;
}

export async function removeComment(id: number): Promise<void> {
  const deleted = await commentsRepository.deleteComment(id);

  if (!deleted) {
    throw new NotFoundError("Comment not found");
  }
}
