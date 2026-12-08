import express from "express";
import router from "./routes/index.routes.js";
import { notFound, errorHandler } from "./middlewares/error.handler.js";

const app = express();

app.use(express.json());
app.use(router);

app.use(notFound); 
app.use(errorHandler);

export default app;