import express from "express";
import { errorHandler } from "./middleware/error.middleware.ts";
import { notFound } from "./middleware/not-found.middleware.ts";
import { commentsRouter } from "./routes/comments.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";

const app = express();

app.use(express.json());
app.use(usersRouter);
app.use(postsRouter);
app.use(commentsRouter);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT ?? 3001);

app.listen(port);
