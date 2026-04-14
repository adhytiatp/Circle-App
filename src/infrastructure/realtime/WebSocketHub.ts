import { WebSocketServer, type WebSocket } from "ws";
import type { Server } from "http";

export class WebSocketHub {
  private readonly wsServer: WebSocketServer;

  constructor(server: Server) {
    this.wsServer = new WebSocketServer({ server, path: "/ws" });
  }

  broadcast(data: unknown) {
    const payload = JSON.stringify(data);
    this.wsServer.clients.forEach((client: WebSocket) => {
      if (client.readyState === client.OPEN) {
        client.send(payload);
      }
    });
  }
}
