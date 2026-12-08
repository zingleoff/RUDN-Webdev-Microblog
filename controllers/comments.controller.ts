import type { RequestHandler } from "express";
import * as commentsService from "../services/comments.service.ts";
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/comments.ts";
import { parseId } from "./parse-id.ts";

type CommentsHandler = RequestHandler<
  Record<string, string>,
  unknown,
  unknown
>;

export const validatePostId: CommentsHandler = (request, _response, next) => {
  try {
    parseId(request.params.postId);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateCommentId: CommentsHandler = (request, _response, next) => {
  try {
    parseId(request.params.id);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const listComments: CommentsHandler = async (request, response) => {
  const postId = parseId(request.params.postId);
  response.status(200).json(await commentsService.listComments(postId));
};

export const createComment: CommentsHandler = async (request, response) => {
  const postId = parseId(request.params.postId);
  const input = request.body as CreateCommentInput;
  response
    .status(201)
    .json(await commentsService.createComment(postId, input));
};

export const updateComment: CommentsHandler = async (request, response) => {
  const id = parseId(request.params.id);
  const input = request.body as UpdateCommentInput;
  response.status(200).json(await commentsService.updateComment(id, input));
};

export const deleteComment: CommentsHandler = async (request, response) => {
  const id = parseId(request.params.id);
  await commentsService.removeComment(id);
  response.status(204).end();
};
