import pool from "../db/config.js";

export const getAllPosts = async () => {
  const { rows } = await pool.query("SELECT * FROM posts");
  return rows;
};

export const getPostById = async (id) => {
  const { rows } = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
  return rows[0];
};

export const getPostsByAuthorId = async (authorId) => {
  const { rows } = await pool.query("SELECT * FROM posts WHERE author_id = $1", [authorId]);
  return rows;
};

export const createPost = async ({ title, content, author_id, published = false }) => {
  const { rows } = await pool.query(
    "INSERT INTO posts (title, content, author_id, published) VALUES ($1, $2, $3, $4) RETURNING *",
    [title, content, author_id, published]
  );
  return rows[0];
};

export const updatePost = async (id, { title, content, author_id, published = false }) => {
  const { rows } = await pool.query(
    "UPDATE posts SET title = $1, content = $2, author_id = $3, published = $4 WHERE id = $5 RETURNING *",
    [title, content, author_id, published, id]
  );
  return rows[0];
};

export const deletePost = async (id) => {
  const { rowCount } = await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  return rowCount > 0;
};