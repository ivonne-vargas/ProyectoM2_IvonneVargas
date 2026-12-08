import {
  getAllPosts,
  getPostById,
  getPostsByAuthorId,
  createPost,
  updatePost,
  deletePost,
} from "../services/posts.service.js";
import { getAuthorById } from "../services/authors.service.js";

const getAll = async (req, res) => {
  try {
    const posts = await getAllPosts();
    res.json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getById = async (req, res) => {
  try {
    const post = await getPostById(Number(req.params.id));
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getByAuthor = async (req, res) => {
  try {
    const authorId = Number(req.params.authorId);
    const author = await getAuthorById(authorId);
    if (!author) return res.status(404).json({ error: "Author not found" });
    const posts = await getPostsByAuthorId(authorId);
    res.json({ author, posts });
  } catch (error) {
    console.error("Error fetching posts by author:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const create = async (req, res) => {
  try {
    const post = await createPost(req.body);
    res.status(201).json(post);
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const update = async (req, res) => {
  try {
    const post = await updatePost(Number(req.params.id), req.body);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const remove = async (req, res) => {
  try {
    const deleted = await deletePost(Number(req.params.id));
    if (!deleted) return res.status(404).json({ error: "Post not found" });
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export { getAll, getById, getByAuthor, create, update, remove };