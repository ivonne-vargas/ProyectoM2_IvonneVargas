import {
    getAllAuthors,
    getAuthorById,
} from "../services/authors.service.js";


const getAll = async (req, res) => {
    try {
        const authors = await getAllAuthors();
        res.json(authors);
    } catch (error) {
        console.error("Error fetching authors:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export { getAll };