import type { QueryResultRow } from "pg";
import { pool } from "../db/pool.ts";
import { ConflictError } from "../types/errors.ts";
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
} from "../types/users.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
} & QueryResultRow;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function listUsers(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    `SELECT id, email, display_name, created_at
     FROM users
     ORDER BY id ASC`,
  );
  return result.rows.map(toUser);
}

export async function findUserById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(
    `SELECT id, email, display_name, created_at
     FROM users
     WHERE id = $1::bigint`,
    [id],
  );
  const row = result.rows[0];
  return row === undefined ? null : toUser(row);
}

export async function insertUser(input: CreateUserInput): Promise<User> {
  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name)
       VALUES ($1, $2)
       RETURNING id, email, display_name, created_at`,
      [input.email, input.displayName],
    );
    return toUser(result.rows[0]);
  } catch (error: unknown) {
    if (isUniqueViolation(error)) {
      throw new ConflictError("Email is already in use");
    }
    throw error;
  }
}

export async function updateUser(
  id: number,
  input: UpdateUserInput,
): Promise<User | null> {
  try {
    const result = await pool.query<UserRow>(
      `UPDATE users
       SET email = COALESCE($2, email),
           display_name = COALESCE($3, display_name)
       WHERE id = $1::bigint
       RETURNING id, email, display_name, created_at`,
      [id, input.email ?? null, input.displayName ?? null],
    );
    const row = result.rows[0];
    return row === undefined ? null : toUser(row);
  } catch (error: unknown) {
    if (isUniqueViolation(error)) {
      throw new ConflictError("Email is already in use");
    }
    throw error;
  }
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1::bigint`,
    [id],
  );
  return result.rowCount !== null && result.rowCount > 0;
}
