import express from "express";
import { errorHandler } from "./middleware/error.middleware.ts";
import { notFound } from "./middleware/not-found.middleware.ts";

const app = express();

app.use(express.json());
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT ?? 3001);

app.listen(port);
