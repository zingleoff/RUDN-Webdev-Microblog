import type { QueryResultRow } from "pg";
import { pool } from "../db/pool.ts";
import type {
  CreatePostInput,
  Post,
  PostListQuery,
  PostSort,
  UpdatePostInput,
} from "../types/posts.ts";

type PostRow = {
  id: number;
  title: string;
  body: string;
  author_id: number;
  display_name: string;
  comments_count: string;
  created_at: Date;
} & QueryResultRow;

type PostExistsRow = {
  exists: boolean;
} & QueryResultRow;

type RepositoryPostListQuery = Omit<PostListQuery, "offset"> & {
  offset: number;
};

const postSelect = `SELECT p.id,
                           p.title,
                           p.body,
                           p.author_id,
                           u.display_name,
                           COUNT(c.id) AS comments_count,
                           p.created_at
                    FROM posts p
                    JOIN users u ON u.id = p.author_id
                    LEFT JOIN comments c ON c.post_id = p.id`;

const sortOrders: Record<PostSort, string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.display_name,
    },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

export async function listPosts(
  query: RepositoryPostListQuery,
): Promise<Post[]> {
  const conditions: string[] = [];
  const values: Array<number | string> = [];

  if (query.authorId !== undefined) {
    values.push(query.authorId);
    conditions.push(`p.author_id = $${values.length}::bigint`);
  }

  if (query.q !== undefined) {
    values.push(query.q);
    conditions.push(
      `strpos(lower(p.title), lower($${values.length})) > 0`,
    );
  }

  const whereClause =
    conditions.length === 0 ? "" : `WHERE ${conditions.join(" AND ")}`;
  const groupClause = "GROUP BY p.id, u.id";
  values.push(query.limit);
  const limitParameter = values.length;
  values.push(query.offset);
  const offsetParameter = values.length;

  const result = await pool.query<PostRow>(
    `${postSelect}
     ${whereClause}
     ${groupClause}
     ORDER BY ${sortOrders[query.sort]}
     LIMIT $${limitParameter}::integer
     OFFSET $${offsetParameter}::bigint`,
    values,
  );
  return result.rows.map(toPost);
}

export async function findPostById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `${postSelect}
     WHERE p.id = $1::bigint
     GROUP BY p.id, u.id`,
    [id],
  );
  const row = result.rows[0];
  return row === undefined ? null : toPost(row);
}

export async function postExists(id: number): Promise<boolean> {
  const result = await pool.query<PostExistsRow>(
    `SELECT EXISTS (
       SELECT 1
       FROM posts
       WHERE id = $1::bigint
     ) AS exists`,
    [id],
  );
  return result.rows[0].exists;
}

export async function insertPost(input: CreatePostInput): Promise<Post> {
  const result = await pool.query<PostRow>(
    `WITH inserted AS (
       INSERT INTO posts (title, body, author_id)
       VALUES ($1, $2, $3)
       RETURNING id, title, body, author_id, created_at
     )
     SELECT inserted.id,
            inserted.title,
            inserted.body,
            inserted.author_id,
            users.display_name,
            0::bigint AS comments_count,
            inserted.created_at
     FROM inserted
     JOIN users ON users.id = inserted.author_id`,
    [input.title, input.body, input.authorId],
  );
  return toPost(result.rows[0]);
}

export async function updatePost(
  id: number,
  input: UpdatePostInput,
): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `WITH updated AS (
       UPDATE posts
       SET title = COALESCE($2, title),
           body = COALESCE($3, body)
       WHERE id = $1::bigint
       RETURNING id, title, body, author_id, created_at
     )
     SELECT updated.id,
            updated.title,
            updated.body,
            updated.author_id,
            users.display_name,
            COUNT(comments.id) AS comments_count,
            updated.created_at
     FROM updated
     JOIN users ON users.id = updated.author_id
     LEFT JOIN comments ON comments.post_id = updated.id
     GROUP BY updated.id,
              updated.title,
              updated.body,
              updated.author_id,
              updated.created_at,
              users.id`,
    [id, input.title ?? null, input.body ?? null],
  );
  const row = result.rows[0];
  return row === undefined ? null : toPost(row);
}

export async function deletePost(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM posts
     WHERE id = $1::bigint`,
    [id],
  );
  return result.rowCount !== null && result.rowCount > 0;
}
