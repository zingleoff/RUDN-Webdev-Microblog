import type { RequestHandler } from "express";
import * as postsService from "../services/posts.service.ts";
import { BadRequestError } from "../types/errors.ts";
import type {
  CreatePostInput,
  PostListQuery,
  PostSort,
  UpdatePostInput,
} from "../types/posts.ts";
import { parseId } from "./parse-id.ts";

type PostsHandler = RequestHandler<Record<string, string>, unknown, unknown>;

const MAX_DATABASE_ID = 2_147_483_647n;
const MAX_SAFE_OFFSET = BigInt(Number.MAX_SAFE_INTEGER);

function singleQueryValue(value: unknown, name: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new BadRequestError(`Query parameter ${name} must appear once`);
  }

  return value;
}

function parseAuthorId(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!/^[0-9]+$/.test(value)) {
    throw new BadRequestError("authorId must be a positive integer");
  }

  const authorId = BigInt(value);

  if (authorId < 1n) {
    throw new BadRequestError("authorId must be a positive integer");
  }

  return authorId > MAX_DATABASE_ID ? 2_147_483_648 : Number(authorId);
}

function parseLimit(value: string | undefined): number {
  if (value === undefined) {
    return 10;
  }

  if (!/^[0-9]+$/.test(value)) {
    throw new BadRequestError("limit must be an integer from 1 to 50");
  }

  const limit = Number(value);

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new BadRequestError("limit must be an integer from 1 to 50");
  }

  return limit;
}

function parsePage(value: string | undefined): bigint {
  if (value === undefined) {
    return 1n;
  }

  if (!/^[0-9]+$/.test(value)) {
    throw new BadRequestError("page must be a positive integer");
  }

  const page = BigInt(value);

  if (page < 1n) {
    throw new BadRequestError("page must be a positive integer");
  }

  return page;
}

function parseSort(value: string | undefined): PostSort {
  if (value === undefined) {
    return "new";
  }

  if (value === "new" || value === "old" || value === "title") {
    return value;
  }

  throw new BadRequestError("sort must be new, old, or title");
}

function parseSearch(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const query = value.trim();
  return query.length === 0 ? undefined : query;
}

function parsePostListQuery(query: Record<string, unknown>): PostListQuery {
  const authorId = parseAuthorId(singleQueryValue(query.authorId, "authorId"));
  const sort = parseSort(singleQueryValue(query.sort, "sort"));
  const limit = parseLimit(singleQueryValue(query.limit, "limit"));
  const page = parsePage(singleQueryValue(query.page, "page"));
  const offset = (page - 1n) * BigInt(limit);
  const search = parseSearch(query.q);

  if (offset > MAX_SAFE_OFFSET) {
    return {
      ...(authorId === undefined ? {} : { authorId }),
      ...(search === undefined ? {} : { q: search }),
      sort,
      limit,
      offset: null,
    };
  }

  return {
    ...(authorId === undefined ? {} : { authorId }),
    ...(search === undefined ? {} : { q: search }),
    sort,
    limit,
    offset: Number(offset),
  };
}

export const listPosts: PostsHandler = async (request, response) => {
  const query = parsePostListQuery(request.query);
  response.status(200).json(await postsService.listPosts(query));
};

export const getPost: PostsHandler = async (request, response) => {
  const id = parseId(request.params.id);
  response.status(200).json(await postsService.getPost(id));
};

export const validatePostId: PostsHandler = (request, _response, next) => {
  try {
    parseId(request.params.id);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const createPost: PostsHandler = async (request, response) => {
  const input = request.body as CreatePostInput;
  response.status(201).json(await postsService.createPost(input));
};

export const updatePost: PostsHandler = async (request, response) => {
  const id = parseId(request.params.id);
  const input = request.body as UpdatePostInput;
  response.status(200).json(await postsService.updatePost(id, input));
};

export const deletePost: PostsHandler = async (request, response) => {
  const id = parseId(request.params.id);
  await postsService.removePost(id);
  response.status(204).end();
};
