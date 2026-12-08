export const notFound = (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
};

export const errorHandler = (err, req, res, next) => {

  if (err.code === "23505") {
    return res.status(400).json({ error: "El email ya está registrado" });
  }
  if (err.code === "23503") {
    return res.status(400).json({ error: "Referencia inválida: el author no existe" });
  }
  if (err.code === "23502") {
    return res.status(400).json({ error: "Faltan campos requeridos" });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido" });
  }

  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
};