// Simple in-memory store for real-time chat functionality
// In production, this would be replaced with a proper WebSocket server or database

interface Message {
  id: string
  text: string
  sender: string
  timestamp: Date
  type: "message" | "system"
}

interface User {
  id: string
  name: string
  joinedAt: Date
}

interface Room {
  id: string
  messages: Message[]
  users: User[]
  createdAt: Date
  lastActivity: Date
}

class ChatStore {
  private rooms = new Map<string, Room>()
  private listeners = new Map<string, Set<(room: Room) => void>>()
  private cleanupInterval: NodeJS.Timeout

  constructor() {
    // Clean up empty rooms every 5 minutes
    this.cleanupInterval = setInterval(
      () => {
        this.cleanupExpiredRooms()
      },
      5 * 60 * 1000,
    )
  }

  getRoom(roomId: string): Room {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, {
        id: roomId,
        messages: [],
        users: [],
        createdAt: new Date(),
        lastActivity: new Date(),
      })
    }
    const room = this.rooms.get(roomId)!
    room.lastActivity = new Date()
    return room
  }

  roomExists(roomId: string): boolean {
    return this.rooms.has(roomId)
  }

  getRoomStats(roomId: string): { userCount: number; messageCount: number; createdAt: Date } | null {
    const room = this.rooms.get(roomId)
    if (!room) return null

    return {
      userCount: room.users.length,
      messageCount: room.messages.filter((m) => m.type === "message").length,
      createdAt: room.createdAt,
    }
  }

  addUser(roomId: string, user: User): void {
    const room = this.getRoom(roomId)

    // Check if user already exists
    const existingUser = room.users.find((u) => u.name === user.name)
    if (existingUser) return

    room.users.push(user)
    room.lastActivity = new Date()

    // Add system message
    const systemMessage: Message = {
      id: Date.now().toString() + Math.random(),
      text: `${user.name} joined the room`,
      sender: "System",
      timestamp: new Date(),
      type: "system",
    }
    room.messages.push(systemMessage)

    this.notifyListeners(roomId, room)
  }

  removeUser(roomId: string, userName: string): void {
    const room = this.getRoom(roomId)
    room.users = room.users.filter((u) => u.name !== userName)
    room.lastActivity = new Date()

    // Add system message
    const systemMessage: Message = {
      id: Date.now().toString() + Math.random(),
      text: `${userName} left the room`,
      sender: "System",
      timestamp: new Date(),
      type: "system",
    }
    room.messages.push(systemMessage)

    // Clean up empty rooms immediately
    if (room.users.length === 0) {
      this.rooms.delete(roomId)
      this.listeners.delete(roomId)
      return
    }

    this.notifyListeners(roomId, room)
  }

  addMessage(roomId: string, message: Omit<Message, "id" | "timestamp">): void {
    const room = this.getRoom(roomId)
    const newMessage: Message = {
      ...message,
      id: Date.now().toString() + Math.random(),
      timestamp: new Date(),
    }

    room.messages.push(newMessage)
    room.lastActivity = new Date()
    this.notifyListeners(roomId, room)
  }

  subscribe(roomId: string, callback: (room: Room) => void): () => void {
    if (!this.listeners.has(roomId)) {
      this.listeners.set(roomId, new Set())
    }

    this.listeners.get(roomId)!.add(callback)

    // Return unsubscribe function
    return () => {
      const roomListeners = this.listeners.get(roomId)
      if (roomListeners) {
        roomListeners.delete(callback)
        if (roomListeners.size === 0) {
          this.listeners.delete(roomId)
        }
      }
    }
  }

  private cleanupExpiredRooms(): void {
    const now = new Date()
    const expiredRooms: string[] = []

    this.rooms.forEach((room, roomId) => {
      // Remove rooms that have been empty for more than 1 hour
      if (room.users.length === 0) {
        const timeSinceLastActivity = now.getTime() - room.lastActivity.getTime()
        if (timeSinceLastActivity > 60 * 60 * 1000) {
          // 1 hour
          expiredRooms.push(roomId)
        }
      }
    })

    expiredRooms.forEach((roomId) => {
      this.rooms.delete(roomId)
      this.listeners.delete(roomId)
    })

    if (expiredRooms.length > 0) {
      console.log(`Cleaned up ${expiredRooms.length} expired rooms`)
    }
  }

  getActiveRooms(): Array<{ id: string; userCount: number; messageCount: number; lastActivity: Date }> {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      userCount: room.users.length,
      messageCount: room.messages.filter((m) => m.type === "message").length,
      lastActivity: room.lastActivity,
    }))
  }

  private notifyListeners(roomId: string, room: Room): void {
    const roomListeners = this.listeners.get(roomId)
    if (roomListeners) {
      roomListeners.forEach((callback) => callback(room))
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
  }
}

export const chatStore = new ChatStore()
export type { Message, User, Room }
