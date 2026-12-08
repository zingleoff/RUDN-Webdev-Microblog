import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.ts";
import {
  validateCreateComment,
  validateUpdateComment,
} from "../middleware/comments.middleware.ts";

export const commentsRouter = Router();

commentsRouter.get(
  "/posts/:postId/comments",
  commentsController.validatePostId,
  commentsController.listComments,
);
commentsRouter.post(
  "/posts/:postId/comments",
  commentsController.validatePostId,
  validateCreateComment,
  commentsController.createComment,
);
commentsRouter.patch(
  "/comments/:id",
  commentsController.validateCommentId,
  validateUpdateComment,
  commentsController.updateComment,
);
commentsRouter.delete(
  "/comments/:id",
  commentsController.deleteComment,
);
