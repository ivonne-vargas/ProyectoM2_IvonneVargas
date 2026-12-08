import {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} from "../services/authors.service.js";

const isEmpty = (value) => typeof value !== "string" || value.trim() === "";

const getAll = async (req, res, next) => {
  try {
    res.json(await getAllAuthors());
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const author = await getAuthorById(id);
    if (!author) return res.status(404).json({ error: "Author not found" });
    res.json(author);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, email, bio } = req.body ?? {};
    if (isEmpty(name) || isEmpty(email)) {
      return res.status(400).json({ error: "name and email are required" });
    }

    const author = await createAuthor({ name: name.trim(), email: email.trim(), bio });
    res.status(201).json(author);
  } catch (error) {
    next(error); // email duplicado llega como 23505
  }
};

const update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const { name, email, bio } = req.body ?? {};
    if (isEmpty(name) || isEmpty(email)) {
      return res.status(400).json({ error: "name and email are required" });
    }

    const author = await updateAuthor(id, { name: name.trim(), email: email.trim(), bio });
    if (!author) return res.status(404).json({ error: "Author not found" });
    res.json(author);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id must be a number" });

    const deleted = await deleteAuthor(id);
    if (!deleted) return res.status(404).json({ error: "Author not found" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export { getAll, getById, create, update, remove };