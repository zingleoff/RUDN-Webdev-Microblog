import * as postsRepository from "../repositories/posts.repository.ts";
import * as usersService from "./users.service.ts";
import { NotFoundError } from "../types/errors.ts";
import type {
  CreatePostInput,
  Post,
  PostListQuery,
  UpdatePostInput,
} from "../types/posts.ts";

export function listPosts(query: PostListQuery): Promise<Post[]> {
  if (query.offset === null) {
    return Promise.resolve([]);
  }

  return postsRepository.listPosts({
    authorId: query.authorId,
    q: query.q,
    sort: query.sort,
    limit: query.limit,
    offset: query.offset,
  });
}

export async function getPost(id: number): Promise<Post> {
  const post = await postsRepository.findPostById(id);

  if (post === null) {
    throw new NotFoundError("Post not found");
  }

  return post;
}

export async function requirePost(id: number): Promise<void> {
  if (!(await postsRepository.postExists(id))) {
    throw new NotFoundError("Post not found");
  }
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  await usersService.requireAuthor(input.authorId);
  return postsRepository.insertPost(input);
}

export async function updatePost(
  id: number,
  input: UpdatePostInput,
): Promise<Post> {
  const post = await postsRepository.updatePost(id, input);

  if (post === null) {
    throw new NotFoundError("Post not found");
  }

  return post;
}

export async function removePost(id: number): Promise<void> {
  const deleted = await postsRepository.deletePost(id);

  if (!deleted) {
    throw new NotFoundError("Post not found");
  }
}
