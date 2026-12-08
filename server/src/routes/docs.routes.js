// GET /api/docs: the OpenAPI file from docs/api, shown with Swagger UI (P2-19).
const fs = require("fs");
const path = require("path");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

const specPath = path.join(__dirname, "../../../docs/api/openapi.yaml");
const spec = YAML.parse(fs.readFileSync(specPath, "utf8"));

const router = express.Router();
router.use("/", swaggerUi.serve, swaggerUi.setup(spec));

module.exports = router;
