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
    // websocket realtime
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.created",
      data: payload,
    });
  }

  publishThreadUpdated(payload: {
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
      event: "thread.updated",
      data: payload,
    });
  }

  publishThreadDeleted(payload: { threadId: number }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.deleted",
      data: payload,
    });
  }

  publishThreadLiked(payload: { threadId: number; userId: number }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.liked",
      data: payload,
    });
  }

  publishThreadUnliked(payload: { threadId: number; userId: number }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.unliked",
      data: payload,
    });
  }

  publishThreadCommentCreated(payload: {
    threadId: number;
    commentId: number;
    parentReplyId: number | null;
  }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.comment.created",
      data: payload,
    });
  }

  publishThreadCommentUpdated(payload: {
    threadId: number;
    commentId: number;
  }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.comment.updated",
      data: payload,
    });
  }

  publishThreadCommentDeleted(payload: {
    threadId: number;
    commentId: number;
  }) {
    const hub = getWebSocketHub();
    if (!hub) {
      return;
    }

    hub.broadcast({
      event: "thread.comment.deleted",
      data: payload,
    });
  }
}
