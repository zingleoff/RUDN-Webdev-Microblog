import { BadRequestError } from "../types/errors.ts";

const MAX_DATABASE_ID = 2_147_483_647n;

export function parseId(value: string): number {
  if (!/^[0-9]+$/.test(value)) {
    throw new BadRequestError("ID must be a positive integer");
  }

  const parsedId = BigInt(value);

  if (parsedId < 1n) {
    throw new BadRequestError("ID must be a positive integer");
  }

  return parsedId > MAX_DATABASE_ID ? 2_147_483_648 : Number(parsedId);
}
