import type { ThreadEventPublisher } from "../../application/ports/ThreadEventPublisher";
import { getWebSocketHub } from "./webSocketHubRegistry";

export class WebSocketThreadEventPublisher implements ThreadEventPublisher {
  publishThreadCreated(payload: {
    id: number;
    content: string | null;
    image: string | null;
    created_at: Date;
    created_by: number;
  }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.created",
      data: payload,
    });
  }
}
