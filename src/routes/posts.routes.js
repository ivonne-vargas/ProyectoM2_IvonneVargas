import express from "express";
import { getAll, getById, getByAuthor, create, update, remove } from "../controllers/posts.controllers.js";

const router = express.Router();

router.get("/", getAll);
router.get("/author/:authorId", getByAuthor); // antes de "/:id"
router.get("/:id", getById);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

export default router;