import type { RequestHandler } from "express";
import * as usersService from "../services/users.service.ts";
import type {
  CreateUserInput,
  UpdateUserInput,
} from "../types/users.ts";
import { parseId } from "./parse-id.ts";

type UserHandler = RequestHandler<Record<string, string>, unknown, unknown>;

export const validateUserId: UserHandler = (request, _response, next) => {
  try {
    parseId(request.params.id);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const listUsers: UserHandler = async (_request, response) => {
  response.status(200).json(await usersService.listUsers());
};

export const getUser: UserHandler = async (request, response) => {
  const id = parseId(request.params.id);
  response.status(200).json(await usersService.getUser(id));
};

export const createUser: UserHandler = async (request, response) => {
  const input = request.body as CreateUserInput;
  response.status(201).json(await usersService.createUser(input));
};

export const updateUser: UserHandler = async (request, response) => {
  const id = parseId(request.params.id);
  const input = request.body as UpdateUserInput;
  response.status(200).json(await usersService.updateUser(id, input));
};

export const deleteUser: UserHandler = async (request, response) => {
  const id = parseId(request.params.id);
  await usersService.removeUser(id);
  response.status(204).end();
};
