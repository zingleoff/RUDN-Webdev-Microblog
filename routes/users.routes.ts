import { Router } from "express";
import * as usersController from "../controllers/users.controller.ts";
import {
  validateCreateUser,
  validateUpdateUser,
} from "../middleware/users.middleware.ts";

export const usersRouter = Router();

usersRouter.get("/users", usersController.listUsers);
usersRouter.get("/users/:id", usersController.getUser);
usersRouter.post(
  "/users",
  validateCreateUser,
  usersController.createUser,
);
usersRouter.patch(
  "/users/:id",
  usersController.validateUserId,
  validateUpdateUser,
  usersController.updateUser,
);
usersRouter.delete("/users/:id", usersController.deleteUser);
