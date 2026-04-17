import type { UserEventPublisher } from "../../application/ports/UserEventPublisher";
import type { FollowChangedPayload } from "../../application/ports/UserEventPublisher";
import { getWebSocketHub } from "./webSocketHubRegistry";

export class WebSocketUserEventPublisher implements UserEventPublisher {
  publishFollowChanged(payload: FollowChangedPayload) {
    // websocket realtime
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "user.follow.changed",
      data: payload,
    });
  }
}
