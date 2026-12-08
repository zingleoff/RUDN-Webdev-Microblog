import type { QueryResultRow } from "pg";
import { pool } from "../db/pool.ts";
import type {
  Comment,
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/comments.ts";

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  display_name: string;
  created_at: Date;
} & QueryResultRow;

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.display_name,
    },
    createdAt: row.created_at.toISOString(),
  };
}

export async function listComments(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `SELECT comments.id,
            comments.post_id,
            comments.body,
            comments.author_id,
            users.display_name,
            comments.created_at
     FROM comments
     JOIN users ON users.id = comments.author_id
     WHERE comments.post_id = $1::bigint
     ORDER BY comments.created_at ASC, comments.id ASC`,
    [postId],
  );
  return result.rows.map(toComment);
}

export async function insertComment(
  postId: number,
  input: CreateCommentInput,
): Promise<Comment> {
  const result = await pool.query<CommentRow>(
    `WITH inserted AS (
       INSERT INTO comments (body, post_id, author_id)
       VALUES ($1, $2, $3)
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT inserted.id,
            inserted.post_id,
            inserted.body,
            inserted.author_id,
            users.display_name,
            inserted.created_at
     FROM inserted
     JOIN users ON users.id = inserted.author_id`,
    [input.body, postId, input.authorId],
  );
  return toComment(result.rows[0]);
}

export async function updateComment(
  id: number,
  input: UpdateCommentInput,
): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `WITH updated AS (
       UPDATE comments
       SET body = $2
       WHERE id = $1::bigint
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT updated.id,
            updated.post_id,
            updated.body,
            updated.author_id,
            users.display_name,
            updated.created_at
     FROM updated
     JOIN users ON users.id = updated.author_id`,
    [id, input.body],
  );
  const row = result.rows[0];
  return row === undefined ? null : toComment(row);
}

export async function deleteComment(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM comments
     WHERE id = $1::bigint`,
    [id],
  );
  return result.rowCount !== null && result.rowCount > 0;
}
