import type { RequestHandler } from "express";
import { BadRequestError } from "../types/errors.ts";
import { bodyRecord } from "./body.ts";
import type {
  CreatePostInput,
  UpdatePostInput,
} from "../types/posts.ts";

type PostBodyHandler = RequestHandler<Record<string, string>, unknown, unknown>;

function parseText(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== "string") {
    throw new BadRequestError(`${field} must be a string`);
  }

  const text = value.trim();

  if (text.length < 1 || text.length > maxLength) {
    throw new BadRequestError(`${field} must be 1 to ${maxLength} characters`);
  }

  return text;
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

export const validateCreatePost: PostBodyHandler = (request, _response, next) => {
  try {
    const body = bodyRecord(request.body);
    const input: CreatePostInput = {
      title: parseText(body.title, "title", 100),
      body: parseText(body.body, "body", 5000),
      authorId: parseAuthorId(body.authorId),
    };
    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateUpdatePost: PostBodyHandler = (request, _response, next) => {
  try {
    const body = bodyRecord(request.body);
    const input: UpdatePostInput = {};

    if ("title" in body) {
      input.title = parseText(body.title, "title", 100);
    }

    if ("body" in body) {
      input.body = parseText(body.body, "body", 5000);
    }

    if (input.title === undefined && input.body === undefined) {
      throw new BadRequestError("At least one post field must be provided");
    }

    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
