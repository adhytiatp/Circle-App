import express from "express";
import cors from "cors";
import { env } from "./config/env";
import apiRoutes from "./interfaces/http/routes/apiRoutes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Welcome to Circle API");
});

// Group route endpoints are mounted under /api.
app.use("/api", apiRoutes);

app.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
});
