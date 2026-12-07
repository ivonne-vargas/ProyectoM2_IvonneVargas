import pool from "../db/config.js";

export const getAllAuthors = async () => {
  const { rows } = await pool.query("SELECT * FROM authors");
  return rows;
};

export const getAuthorById = async (id) => {
  const { rows } = await pool.query("SELECT * FROM authors WHERE id = $1", [id]);
  return rows[0];
};