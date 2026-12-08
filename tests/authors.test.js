import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import pool from "../src/db/config.js";

const unique = Date.now(); // para que los emails nunca se repitan entre ejecuciones
const baseEmail = `base-${unique}@example.com`;
let baseAuthor;
const createdIds = []; // ids de todo lo que se crea, para limpiar al final

beforeAll(async () => {
  const response = await request(app)
    .post("/authors")
    .send({ name: "Base Author", email: baseEmail, bio: "Bio base" });

  baseAuthor = response.body;
  createdIds.push(baseAuthor.id);
});

afterAll(async () => {
  await pool.query("DELETE FROM authors WHERE id = ANY($1)", [createdIds]);
  await pool.end();
}); //ANY($1) permite pasar un array de ids para borrar todos los que se crearon durante los tests

describe("Crear authors (POST /authors)", () => {
  test("crea un author con datos válidos", async () => {
    const response = await request(app)
      .post("/authors")
      .send({ name: "Nuevo Author", email: `new-${unique}@example.com`, bio: "Hola" });

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body.name).toBe("Nuevo Author");

    createdIds.push(response.body.id);
  });

  test("rechaza un body vacío con 400", async () => {
    const response = await request(app).post("/authors").send({});

    expect(response.statusCode).toBe(400);
    expect(response.body).toHaveProperty("error");
  });

  test("rechaza un email duplicado con 400", async () => {
    const response = await request(app)
      .post("/authors")
      .send({ name: "Duplicado", email: baseEmail });

    expect(response.statusCode).toBe(400);
  });
});

describe("Consultar authors (GET /authors)", () => {
  test("GET /authors devuelve una lista", async () => {
    const response = await request(app).get("/authors");

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test("GET /authors/:id devuelve el author pedido", async () => {
    const response = await request(app).get(`/authors/${baseAuthor.id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.id).toBe(baseAuthor.id);
    expect(response.body.email).toBe(baseEmail);
  });

  test("GET /authors/abc responde 400 (id inválido)", async () => {
    const response = await request(app).get("/authors/abc");

    expect(response.statusCode).toBe(400);
  });

  test("GET /authors/999999 responde 404 (no existe)", async () => {
    const response = await request(app).get("/authors/999999");

    expect(response.statusCode).toBe(404);
  });
});

describe("Actualizar y eliminar authors (PUT y DELETE /authors/:id)", () => {
  let authorId;

  beforeAll(async () => {
    const response = await request(app)
      .post("/authors")
      .send({ name: "Para editar", email: `edit-${unique}@example.com` });

    authorId = response.body.id;
    createdIds.push(authorId);
  });

  test("PUT actualiza el author", async () => {
    const response = await request(app)
      .put(`/authors/${authorId}`)
      .send({ name: "Nombre Actualizado", email: `edit-${unique}@example.com`, bio: "Nueva bio" });

    expect(response.statusCode).toBe(200);
    expect(response.body.name).toBe("Nombre Actualizado");
    expect(response.body.bio).toBe("Nueva bio");
  });

  test("PUT sin name responde 400", async () => {
    const response = await request(app)
      .put(`/authors/${authorId}`)
      .send({ email: `edit-${unique}@example.com` });

    expect(response.statusCode).toBe(400);
  });

  test("PUT a un author inexistente responde 404", async () => {
    const response = await request(app)
      .put("/authors/999999")
      .send({ name: "Nadie", email: "nadie@example.com" });

    expect(response.statusCode).toBe(404);
  });

  test("DELETE elimina el author", async () => {
    const response = await request(app).delete(`/authors/${authorId}`);

    expect(response.statusCode).toBe(204);
  });

  test("DELETE de un author ya eliminado responde 404", async () => {
    const response = await request(app).delete(`/authors/${authorId}`);

    expect(response.statusCode).toBe(404);
  });
});