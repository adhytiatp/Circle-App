import express from "express";
import cors from "cors";
import path from "path";
import { createServer } from "http";
import { env } from "./config/env";
import apiRoutes from "./interfaces/http/routes/apiRoutes";
import { errorMiddleware } from "./interfaces/http/middlewares/errorMiddleware";
import { WebSocketHub } from "./infrastructure/realtime/WebSocketHub";
import { setWebSocketHub } from "./infrastructure/realtime/webSocketHubRegistry";

const app = express();

app.use(cors());
app.use(express.json());
app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "public", "uploads")),
);

app.get("/", (_req, res) => {
  res.send("Welcome to Stack API");
});

// Group route endpoints are mounted under /api.
app.use("/api", apiRoutes);
app.use(errorMiddleware);

const server = createServer(app);
const webSocketHub = new WebSocketHub(server);
setWebSocketHub(webSocketHub);

server.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
  console.log(`WebSocket is running on ws://localhost:${env.PORT}/ws`);
});
