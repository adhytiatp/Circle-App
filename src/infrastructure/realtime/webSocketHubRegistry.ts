import type { WebSocketHub } from "./WebSocketHub";

let hub: WebSocketHub | null = null;

export const setWebSocketHub = (nextHub: WebSocketHub) => {
  hub = nextHub;
};

export const getWebSocketHub = () => hub;
