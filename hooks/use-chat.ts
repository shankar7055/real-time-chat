"use client"

import { useState, useEffect, useCallback } from "react"
import { chatStore, type User, type Room } from "@/lib/chat-store"

export function useChat(roomId: string, userName: string) {
  const [room, setRoom] = useState<Room | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Join the room
    const user: User = {
      id: Date.now().toString(),
      name: userName,
      joinedAt: new Date(),
    }

    chatStore.addUser(roomId, user)
    setIsConnected(true)

    // Subscribe to room updates
    const unsubscribe = chatStore.subscribe(roomId, (updatedRoom) => {
      setRoom(updatedRoom)
    })

    // Initial room state
    setRoom(chatStore.getRoom(roomId))

    // Cleanup on unmount
    return () => {
      chatStore.removeUser(roomId, userName)
      unsubscribe()
      setIsConnected(false)
    }
  }, [roomId, userName])

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return

      chatStore.addMessage(roomId, {
        text: text.trim(),
        sender: userName,
        type: "message",
      })
    },
    [roomId, userName],
  )

  return {
    room,
    isConnected,
    sendMessage,
    messages: room?.messages || [],
    users: room?.users || [],
  }
}
