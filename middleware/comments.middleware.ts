import type { RequestHandler } from "express";
import { BadRequestError } from "../types/errors.ts";
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/comments.ts";
import { bodyRecord } from "./body.ts";

type CommentBodyHandler = RequestHandler<
  Record<string, string>,
  unknown,
  unknown
>;

function parseBody(value: unknown): string {
  if (typeof value !== "string") {
    throw new BadRequestError("body must be a string");
  }

  const body = value.trim();

  if (body.length < 1 || body.length > 1000) {
    throw new BadRequestError("body must be 1 to 1000 characters");
  }

  return body;
}

function parseAuthorId(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1
  ) {
    throw new BadRequestError("authorId must be a positive integer");
  }

  return value;
}

export const validateCreateComment: CommentBodyHandler = (
  request,
  _response,
  next,
) => {
  try {
    const body = bodyRecord(request.body);
    const input: CreateCommentInput = {
      body: parseBody(body.body),
      authorId: parseAuthorId(body.authorId),
    };
    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateUpdateComment: CommentBodyHandler = (
  request,
  _response,
  next,
) => {
  try {
    const body = bodyRecord(request.body);
    const input: UpdateCommentInput = {
      body: parseBody(body.body),
    };
    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
