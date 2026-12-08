import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import pool from "../src/db/config.js";

let authorId;

// Crea un post de prueba; "overrides" para cambiar campos en cada test
const newPost = (overrides = {}) =>
  request(app)
    .post("/posts")
    .send({ title: "Post de prueba", content: "Contenido de prueba", author_id: authorId, ...overrides });

beforeAll(async () => {
  const response = await request(app)
    .post("/authors")
    .send({ name: "Author de posts", email: `posts-${Date.now()}@example.com` });

  authorId = response.body.id;
});

afterAll(async () => {
  await pool.query("DELETE FROM authors WHERE id = $1", [authorId]);
  await pool.end();
});

describe("Crear y consultar posts (POST y GET /posts)", () => {
  let postId;

  beforeAll(async () => {
    const response = await newPost({ title: "Post para consultar" });
    postId = response.body.id;
  });

  test("POST /posts crea un post (published es false por defecto)", async () => {
    const response = await newPost();

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body.author_id).toBe(authorId);
    expect(response.body.published).toBe(false);
  });

  test("POST /posts sin title responde 400", async () => {
    const response = await newPost({ title: "" });

    expect(response.statusCode).toBe(400);
  });

  test("POST /posts con un author inexistente responde 400", async () => {
    const response = await newPost({ author_id: 999999 });

    expect(response.statusCode).toBe(400);
  });

  test("GET /posts devuelve una lista", async () => {
    const response = await request(app).get("/posts");

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("GET /posts/:id devuelve el post pedido", async () => {
    const response = await request(app).get(`/posts/${postId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.title).toBe("Post para consultar");
  });

  test("GET /posts/author/:authorId devuelve el author y sus posts", async () => {
    const response = await request(app).get(`/posts/author/${authorId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.author.id).toBe(authorId);
    expect(response.body.posts.length).toBeGreaterThan(0);
  });

  test("GET /posts/999999 responde 404", async () => {
    const response = await request(app).get("/posts/999999");

    expect(response.statusCode).toBe(404);
  });
});

describe("Actualizar y eliminar posts (PUT y DELETE /posts/:id)", () => {
  let postId;

  beforeAll(async () => {
    const response = await newPost({ title: "Post para editar" });
    postId = response.body.id;
  });

  test("PUT actualiza el post", async () => {
    const response = await request(app)
      .put(`/posts/${postId}`)
      .send({ title: "Título nuevo", content: "Contenido nuevo", author_id: authorId, published: true });

    expect(response.statusCode).toBe(200);
    expect(response.body.title).toBe("Título nuevo");
    expect(response.body.published).toBe(true);
  });

  test("PUT a un post inexistente responde 404", async () => {
    const response = await request(app)
      .put("/posts/999999")
      .send({ title: "X", content: "Y", author_id: authorId });

    expect(response.statusCode).toBe(404);
  });

  test("DELETE elimina el post", async () => {
    const response = await request(app).delete(`/posts/${postId}`);

    expect(response.statusCode).toBe(204);
  });

  test("DELETE de un post ya eliminado responde 404", async () => {
    const response = await request(app).delete(`/posts/${postId}`);

    expect(response.statusCode).toBe(404);
  });
});