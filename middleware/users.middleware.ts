import type { RequestHandler } from "express";
import { BadRequestError } from "../types/errors.ts";
import { bodyRecord } from "./body.ts";
import type { CreateUserInput, UpdateUserInput } from "../types/users.ts";

type UserBodyHandler = RequestHandler<Record<string, string>, unknown, unknown>;

function parseEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new BadRequestError("Email must be a string");
  }

  const email = value.trim();
  const atIndex = email.indexOf("@");

  if (
    atIndex < 1 ||
    atIndex !== email.lastIndexOf("@") ||
    atIndex === email.length - 1 ||
    /\s/.test(email)
  ) {
    throw new BadRequestError("Email must contain one @ and no whitespace");
  }

  return email;
}

function parseDisplayName(value: unknown): string {
  if (typeof value !== "string") {
    throw new BadRequestError("Display name must be a string");
  }

  const displayName = value.trim();

  if (displayName.length < 1 || displayName.length > 50) {
    throw new BadRequestError("Display name must be 1 to 50 characters");
  }

  return displayName;
}

export const validateCreateUser: UserBodyHandler = (request, _response, next) => {
  try {
    const body = bodyRecord(request.body);
    const input: CreateUserInput = {
      email: parseEmail(body.email),
      displayName: parseDisplayName(body.displayName),
    };
    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateUpdateUser: UserBodyHandler = (request, _response, next) => {
  try {
    const body = bodyRecord(request.body);
    const input: UpdateUserInput = {};

    if ("email" in body) {
      input.email = parseEmail(body.email);
    }

    if ("displayName" in body) {
      input.displayName = parseDisplayName(body.displayName);
    }

    if (input.email === undefined && input.displayName === undefined) {
      throw new BadRequestError("At least one user field must be provided");
    }

    request.body = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
