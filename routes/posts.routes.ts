import { Router } from "express";
import * as postsController from "../controllers/posts.controller.ts";
import {
  validateCreatePost,
  validateUpdatePost,
} from "../middleware/posts.middleware.ts";

export const postsRouter = Router();

postsRouter.get("/posts", postsController.listPosts);
postsRouter.get("/posts/:id", postsController.getPost);
postsRouter.post(
  "/posts",
  validateCreatePost,
  postsController.createPost,
);
postsRouter.patch(
  "/posts/:id",
  postsController.validatePostId,
  validateUpdatePost,
  postsController.updatePost,
);
postsRouter.delete("/posts/:id", postsController.deletePost);
