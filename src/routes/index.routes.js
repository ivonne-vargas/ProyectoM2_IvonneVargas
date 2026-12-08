import express from "express";
import authorsRouter from "./authors.routes.js";
import postsRouter from "./posts.routes.js";

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ status: 200, message: "OK", timeStamp: new Date().toISOString() });
});

router.use("/authors", authorsRouter);
router.use("/posts", postsRouter);

export default router;