import * as postsRepository from "../repositories/posts.repository.ts";
import { NotFoundError } from "../types/errors.ts";
import type { Post, PostListQuery } from "../types/posts.ts";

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
