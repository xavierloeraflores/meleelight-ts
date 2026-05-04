import type { RoomClientMessage, RoomServerMessage } from '@/types/domain';

export type RoomClientOptions = {
  url?: string;
  onMessage?: (message: RoomServerMessage) => void;
  onStatus?: (status: 'closed' | 'connecting' | 'open' | 'error') => void;
};

export class RoomClient {
  private socket?: WebSocket;
  private readonly pending: RoomClientMessage[] = [];
  private readonly url: string;
  private readonly onMessage?: (message: RoomServerMessage) => void;
  private readonly onStatus?: (status: 'closed' | 'connecting' | 'open' | 'error') => void;

  constructor(options: RoomClientOptions = {}) {
    this.url = options.url ?? import.meta.env.VITE_MULTIPLAYER_URL ?? wsUrlFromLocation();
    this.onMessage = options.onMessage;
    this.onStatus = options.onStatus;
  }

  connect(): void {
    if (this.socket && this.socket.readyState <= WebSocket.OPEN) {
      return;
    }
    this.onStatus?.('connecting');
    this.socket = new WebSocket(this.url);
    this.socket.addEventListener('open', () => {
      this.onStatus?.('open');
      this.flush();
    });
    this.socket.addEventListener('close', () => this.onStatus?.('closed'));
    this.socket.addEventListener('error', () => this.onStatus?.('error'));
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as RoomServerMessage;
      this.onMessage?.(message);
    });
  }

  send(message: RoomClientMessage): void {
    this.connect();
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      this.pending.push(message);
    }
  }

  close(): void {
    this.socket?.close();
  }

  private flush(): void {
    while (this.pending.length > 0 && this.socket?.readyState === WebSocket.OPEN) {
      const message = this.pending.shift();
      if (message) {
        this.socket.send(JSON.stringify(message));
      }
    }
  }
}

function wsUrlFromLocation(): string {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${location.host}/rooms`;
}
