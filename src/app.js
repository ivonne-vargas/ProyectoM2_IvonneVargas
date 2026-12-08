import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import router from "./routes/index.routes.js";
import { notFound, errorHandler } from "./middlewares/error.handler.js";

const app = express();
const swaggerDocument = YAML.load("./docs/openapi.yaml");

app.use(express.json());
app.use(router);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(notFound); 
app.use(errorHandler);

export default app;