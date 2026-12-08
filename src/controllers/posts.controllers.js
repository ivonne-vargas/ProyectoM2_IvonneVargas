import {
  getAllPosts,
  getPostById,
  getPostsByAuthorId,
  createPost,
  updatePost,
  deletePost,
} from "../services/posts.service.js";
import { getAuthorById } from "../services/authors.service.js";

const isEmpty = (value) => typeof value !== "string" || value.trim() === "";


const validatePost = ({ title, content, author_id, published = false }) => {
  if (isEmpty(title) || isEmpty(content)) return "title and content are required";
  if (!Number.isInteger(author_id)) return "author_id must be an integer";
  if (published !== undefined && typeof published !== "boolean") {
    return "published must be true or false";
  }
  return null;
};

const getAll = async (req, res, next) => {
  try {
    res.json(await getAllPosts());
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const post = await getPostById(id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    next(error);
  }
};

const getByAuthor = async (req, res, next) => {
  try {
    const authorId = Number(req.params.authorId);
    if (Number.isNaN(authorId)) return res.status(400).json({ error: "authorId must be a number" });

    const author = await getAuthorById(authorId);
    if (!author) return res.status(404).json({ error: "Author not found" });

    const posts = await getPostsByAuthorId(authorId);
    res.json({ author, posts });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const message = validatePost(body);
    if (message) return res.status(400).json({ error: message });

    const post = await createPost({ ...body, title: body.title.trim(), content: body.content.trim() });
    res.status(201).json(post); // author_id inexistente llega como 23503
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const body = req.body ?? {};
    const message = validatePost(body);
    if (message) return res.status(400).json({ error: message });

    const post = await updatePost(id, { ...body, title: body.title.trim(), content: body.content.trim() });
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const deleted = await deletePost(id);
    if (!deleted) return res.status(404).json({ error: "Post not found" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export { getAll, getById, getByAuthor, create, update, remove };