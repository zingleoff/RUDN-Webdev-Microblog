import type { ErrorRequestHandler } from "express";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../types/errors.ts";

type BodyParserError = Error & {
  status: number;
  type: string;
};

function isBodyParserError(error: unknown): error is BodyParserError {
  return (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    "type" in error &&
    typeof error.type === "string"
  );
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  if (error instanceof BadRequestError) {
    response.status(400).json({ error: error.message });
    return;
  }

  if (error instanceof NotFoundError) {
    response.status(404).json({ error: error.message });
    return;
  }

  if (error instanceof ConflictError) {
    response.status(409).json({ error: error.message });
    return;
  }

  if (isBodyParserError(error) && error.type === "entity.parse.failed") {
    response.status(400).json({ error: "Request body contains invalid JSON" });
    return;
  }

  response.status(500).json({ error: "Internal server error" });
};
