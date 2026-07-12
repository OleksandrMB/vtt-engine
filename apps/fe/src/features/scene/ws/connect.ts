// apps/fe/src/features/scene/ws/connection.ts
export type ConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "failed"

type Listener = (event: MessageEvent) => void
type StateListener = (state: ConnectionState) => void

const RECONNECT_DELAY_MS = 1500
const MAX_RECONNECT_ATTEMPTS = 5

export class GameSocket {
  private socket: WebSocket | null = null
  private state: ConnectionState = "idle"
  private reconnectAttempts = 0
  private messageListeners = new Set<Listener>()
  private stateListeners = new Set<StateListener>()
  private intentionalClose = false
  private url: string

  constructor(url: string) {
    this.url = url
  }

  connect() {
    this.intentionalClose = false
    this.setState(this.reconnectAttempts > 0 ? "reconnecting" : "connecting")

    this.socket = new WebSocket(this.url)

    this.socket.onopen = () => {
      this.reconnectAttempts = 0
      this.setState("connected")
    }

    this.socket.onmessage = (event) => {
      this.messageListeners.forEach((listener) => listener(event))
    }

    this.socket.onclose = () => {
      if (this.intentionalClose) return
      if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        this.setState("failed")
        return
      }
      this.reconnectAttempts++
      setTimeout(() => this.connect(), RECONNECT_DELAY_MS)
    }

    this.socket.onerror = () => {
      // onclose will fire right after; let that path own reconnect logic
    }
  }

  send(message: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
    }
  }

  close() {
    this.intentionalClose = true
    this.socket?.close()
    this.setState("idle")
  }

  onMessage(listener: Listener) {
    this.messageListeners.add(listener)
    return () => this.messageListeners.delete(listener)
  }

  onStateChange(listener: StateListener) {
    this.stateListeners.add(listener)
    return () => this.stateListeners.delete(listener)
  }

  private setState(state: ConnectionState) {
    this.state = state
    this.stateListeners.forEach((listener) => listener(state))
  }

  getState() {
    return this.state
  }
}
