import express from "express";
import router from "./routes/authors.routes.js";

const app = express();

app.get("/health", (req, res) => {
  res.json({ status: 200, message: "OK", timeStamp: new Date().toISOString() });
});

app.use(express.json());
app.use("/authors", router);

export default app;

