import * as usersRepository from "../repositories/users.repository.ts";
import { BadRequestError, NotFoundError } from "../types/errors.ts";
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
} from "../types/users.ts";

export function listUsers(): Promise<User[]> {
  return usersRepository.listUsers();
}

export async function getUser(id: number): Promise<User> {
  const user = await usersRepository.findUserById(id);

  if (user === null) {
    throw new NotFoundError("User not found");
  }

  return user;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  return usersRepository.insertUser(input);
}

export async function updateUser(
  id: number,
  input: UpdateUserInput,
): Promise<User> {
  const user = await usersRepository.updateUser(id, input);

  if (user === null) {
    throw new NotFoundError("User not found");
  }

  return user;
}

export async function removeUser(id: number): Promise<void> {
  const deleted = await usersRepository.deleteUser(id);

  if (!deleted) {
    throw new NotFoundError("User not found");
  }
}

export async function requireAuthor(id: number): Promise<void> {
  const user = await usersRepository.findUserById(id);

  if (user === null) {
    throw new BadRequestError("Author does not exist");
  }
}
