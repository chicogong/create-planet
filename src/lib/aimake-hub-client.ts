"use client";

type HubAction = "GET" | "SET";
type HubMessage = {
  type: "AIMAKE_HUB";
  action: HubAction;
  key: string;
  payload?: unknown;
  id: string;
};

type PendingRequest = {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

export class AimakeHubClient {
  private iframe: HTMLIFrameElement | null = null;
  private isReady = false;
  private messageQueue: HubMessage[] = [];
  private callbacks = new Map<string, PendingRequest>();
  private readonly hubOrigin = process.env.NODE_ENV === "development"
    ? "http://localhost:3007"
    : "https://hub.aimake.cc";

  private handleMessage = (event: MessageEvent) => {
    if (event.origin !== this.hubOrigin || event.source !== this.iframe?.contentWindow) return;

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
    return new Promise((resolve, reject) => {
      const id = crypto.randomUUID();
      const timer = setTimeout(() => {
        this.callbacks.delete(id);
        this.messageQueue = this.messageQueue.filter((message) => message.id !== id);
        reject(new Error("Aimake Hub connection timed out"));
      }, 3_000);
      this.callbacks.set(id, { resolve, reject, timer });

      const message: HubMessage = { type: "AIMAKE_HUB", action, key, id };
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
