import { Router } from "express";
import * as postsController from "../controllers/posts.controller.ts";

export const postsRouter = Router();

postsRouter.get("/posts", postsController.listPosts);
postsRouter.get("/posts/:id", postsController.getPost);
