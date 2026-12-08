import { BadRequestError } from "../types/errors.ts";

export function bodyRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new BadRequestError("Request body must be an object");
  }

  return value as Record<string, unknown>;
}
