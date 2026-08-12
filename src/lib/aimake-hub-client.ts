"use client";

type HubAction = "GET" | "SET";
type HubMessage = {
  type: "AIMAKE_HUB";
  action: HubAction;
  key: string;
  schemaVersion: HubSchemaVersion;
  payload?: unknown;
  id: string;
};

type HubSchemaVersion = "aimake.learning-sessions.v1" | "aimake.backpack.v1";
const HUB_SCHEMAS: Readonly<Record<string, HubSchemaVersion>> = {
  learning_sessions_v1: "aimake.learning-sessions.v1",
  aimake_backpack: "aimake.backpack.v1",
};

export function getHubSchemaVersion(key: string): HubSchemaVersion {
  const schemaVersion = HUB_SCHEMAS[key];
  if (!schemaVersion) throw new Error("Unsupported Aimake Hub key");
  return schemaVersion;
}

export function isExpectedHubResponse(data: Record<string, unknown>, key: string, schemaVersion: HubSchemaVersion): boolean {
  return (data.key === undefined || data.key === key) &&
    (data.schemaVersion === undefined || data.schemaVersion === schemaVersion);
}

export const getAimakeHubOrigin = (nodeEnv = process.env.NODE_ENV) =>
  nodeEnv === "development" ? "http://localhost:3007" : "https://hub.aimake.cc";

export function isTrustedHubEvent(
  event: Pick<MessageEvent, "origin" | "source">,
  hubOrigin: string,
  hubWindow: Window | null,
): boolean {
  return event.origin === hubOrigin && event.source === hubWindow;
}

type PendingRequest = {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
  key: string;
  schemaVersion: HubSchemaVersion;
};

export class AimakeHubClient {
  private iframe: HTMLIFrameElement | null = null;
  private isReady = false;
  private messageQueue: HubMessage[] = [];
  private callbacks = new Map<string, PendingRequest>();
  private readonly hubOrigin = getAimakeHubOrigin();

  private handleMessage = (event: MessageEvent) => {
    if (!isTrustedHubEvent(event, this.hubOrigin, this.iframe?.contentWindow ?? null)) return;

    const data = event.data as Record<string, unknown> | null;
    if (data?.type !== "AIMAKE_HUB_REPLY" && data?.type !== "AIMAKE_HUB_ACK") return;

    if (data.action === "READY") {
      this.isReady = true;
      this.flushQueue();
      return;
    }

    if (typeof data.id !== "string") return;
    const pending = this.callbacks.get(data.id);
    if (!pending) return;

    clearTimeout(pending.timer);
    this.callbacks.delete(data.id);
    if (!isExpectedHubResponse(data, pending.key, pending.schemaVersion)) {
      pending.reject(new Error("Aimake Hub response contract mismatch"));
      return;
    }
    if (data.status === "error") {
      pending.reject(new Error(typeof data.error === "string" ? data.error : "Hub request failed"));
      return;
    }
    pending.resolve(data.payload);
  };

  public init() {
    if (typeof window === "undefined" || this.iframe) return;

    this.iframe = document.createElement("iframe");
    this.iframe.src = this.hubOrigin;
    this.iframe.title = "Aimake learning record hub";
    this.iframe.hidden = true;
    document.body.appendChild(this.iframe);
    window.addEventListener("message", this.handleMessage);
  }

  private flushQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) this.iframe?.contentWindow?.postMessage(message, this.hubOrigin);
    }
  }

  private send(action: HubAction, key: string, payload?: unknown): Promise<unknown> {
    this.init();
    const schemaVersion = getHubSchemaVersion(key);
    return new Promise((resolve, reject) => {
      const id = crypto.randomUUID();
      const timer = setTimeout(() => {
        this.callbacks.delete(id);
        this.messageQueue = this.messageQueue.filter((message) => message.id !== id);
        reject(new Error("Aimake Hub connection timed out"));
      }, 3_000);
      this.callbacks.set(id, { resolve, reject, timer, key, schemaVersion });

      const message: HubMessage = { type: "AIMAKE_HUB", action, key, schemaVersion, id };
      if (payload !== undefined) message.payload = payload;

      if (this.isReady && this.iframe?.contentWindow) {
        this.iframe.contentWindow.postMessage(message, this.hubOrigin);
      } else {
        this.messageQueue.push(message);
      }
    });
  }

  public async setItem(key: string, value: unknown): Promise<void> {
    await this.send("SET", key, value);
  }

  public getItem(key: string): Promise<unknown> {
    return this.send("GET", key);
  }
}

export const aimakeHub = typeof window !== "undefined" ? new AimakeHubClient() : null;
