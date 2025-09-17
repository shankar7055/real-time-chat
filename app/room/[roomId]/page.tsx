"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useTheme } from "next-themes"
import { useChat } from "@/hooks/use-chat"
import { RoomValidator } from "@/components/room-validator"

export default function ChatRoom() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  const roomId = params.roomId as string
  const userName = searchParams.get("name") || ""

  const [newMessage, setNewMessage] = useState("")
  const [copied, setCopied] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { room, isConnected, sendMessage, messages, users } = useChat(roomId, userName)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!newMessage.trim()) return
    sendMessage(newMessage)
    setNewMessage("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const copyRoomCode = async () => {
    await navigator.clipboard.writeText(roomId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const leaveRoom = () => {
    router.push("/")
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <RoomValidator roomId={roomId} userName={userName}>
      <div className="min-h-screen bg-background flex flex-col scan-lines crt-flicker">
        <div className="border-b bg-card terminal-border">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={leaveRoom} className="terminal-button">
                <span className="font-mono text-xs">EXIT</span>
              </Button>
              <div className="flex items-center gap-2">
                <div className="ascii-art text-xs">{`[CHAT]`}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-mono terminal-glow uppercase tracking-wider">ROOM_{roomId}</h1>
                    {isConnected ? (
                      <span className="text-primary font-mono text-xs">[ONLINE]</span>
                    ) : (
                      <span className="text-destructive font-mono text-xs">[OFFLINE]</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                    <span>USERS: {users.length}</span>
                    {room && (
                      <>
                        <span>|</span>
                        <span>CREATED: {room.createdAt.toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={copyRoomCode}
                className="terminal-button font-mono bg-transparent"
              >
                {copied ? "[COPIED]" : "[COPY_CODE]"}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="terminal-button"
              >
                <span className="text-xs font-mono">THEME</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex">
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="ascii-art terminal-glow mb-4">
                      {`    ╔═══════════════════════════╗
    ║     TERMINAL READY        ║
    ║   AWAITING INPUT...       ║
    ╚═══════════════════════════╝`}
                    </div>
                    <h3 className="text-lg font-mono text-muted-foreground mb-2 terminal-glow">
                      ROOM_{roomId} INITIALIZED
                    </h3>
                    <p className="text-sm text-muted-foreground font-mono">[SYSTEM] READY FOR MESSAGE TRANSMISSION</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div key={message.id}>
                      {message.type === "system" ? (
                        <div className="flex justify-center">
                          <Badge variant="secondary" className="text-xs font-mono terminal-border bg-muted">
                            [SYSTEM] {message.text.toUpperCase()}
                          </Badge>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <Avatar className="h-8 w-8 terminal-border">
                            <AvatarFallback className="text-xs font-mono bg-card text-card-foreground">
                              {getInitials(message.sender)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm terminal-glow">{message.sender.toUpperCase()}</span>
                              <span className="text-xs text-muted-foreground font-mono">
                                [{formatTime(message.timestamp)}]
                              </span>
                            </div>
                            <div className="bg-muted terminal-border p-3 text-sm font-mono">{message.text}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="border-t p-4 terminal-border">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="ENTER_MESSAGE:"
                  className="flex-1 terminal-input font-mono placeholder:text-muted-foreground"
                  disabled={!isConnected}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || !isConnected}
                  className="terminal-button font-mono"
                >
                  [SEND]
                </Button>
              </div>
            </div>
          </div>

          <Card className="w-64 m-4 ml-0 terminal-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2 font-mono terminal-glow">
                <div className="ascii-art text-xs">{`[USR]`}</div>
                ONLINE_USERS ({users.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {users.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4 font-mono">[NO_USERS_DETECTED]</p>
                ) : (
                  users.map((user) => (
                    <div key={user.id} className="flex items-center gap-2 p-2 terminal-border bg-muted/50">
                      <Avatar className="h-6 w-6 terminal-border">
                        <AvatarFallback className="text-xs font-mono bg-card text-card-foreground">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-mono">{user.name.toUpperCase()}</span>
                      {user.name === userName && (
                        <Badge variant="secondary" className="text-xs ml-auto font-mono terminal-border">
                          [YOU]
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoomValidator>
  )
}
