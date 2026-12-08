export type User = {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
};

export type CreateUserInput = {
  email: string;
  displayName: string;
};

export type UpdateUserInput = {
  email?: string;
  displayName?: string;
};
