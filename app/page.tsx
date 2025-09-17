"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const [name, setName] = useState("")
  const [roomCode, setRoomCode] = useState("")
  const router = useRouter()

  const createNewRoom = () => {
    if (!name.trim()) return
    const newRoomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
    router.push(`/room/${newRoomCode}?name=${encodeURIComponent(name.trim())}`)
  }

  const joinRoom = () => {
    if (!name.trim() || !roomCode.trim()) return
    const cleanRoomCode = roomCode.trim().toUpperCase()
    router.push(`/room/${cleanRoomCode}?name=${encodeURIComponent(name.trim())}`)
  }

  const isNameValid = name.trim().length > 0 && name.trim().length <= 50
  const isRoomCodeValid = roomCode.trim().length >= 3

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 scan-lines crt-flicker">
      <Card className="w-full max-w-md terminal-border">
        <CardHeader className="text-center space-y-4">
          <div className="ascii-art terminal-glow">
            {`╔══════════════════════════════════╗
║        REAL TIME CHAT v1.0       ║
║     [TERMINAL INTERFACE MODE]    ║
╚══════════════════════════════════╝`}
          </div>
          <CardTitle className="text-2xl font-mono terminal-glow uppercase tracking-wider">
            &gt;&gt; CHAT SYSTEM ONLINE &lt;&lt;
          </CardTitle>
          <CardDescription className="text-muted-foreground font-mono">
            [TEMP_ROOM] EXPIRES WHEN ALL USERS EXIT
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button onClick={createNewRoom} className="w-full terminal-button font-mono" disabled={!isNameValid}>
            [CREATE_NEW_ROOM]
          </Button>

          <div className="space-y-3">
            <div>
              <Input
                type="text"
                placeholder="ENTER_USERNAME:"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full terminal-input font-mono placeholder:text-muted-foreground"
                maxLength={50}
              />
              {name.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1 font-mono">[{name.length}/50] CHARS</p>
              )}
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="ROOM_CODE:"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full terminal-input font-mono placeholder:text-muted-foreground"
                  maxLength={10}
                />
                {roomCode.length > 0 && roomCode.length < 3 && (
                  <p className="text-xs text-destructive mt-1 font-mono">[ERROR] MIN 3 CHARS REQUIRED</p>
                )}
              </div>
              <Button
                onClick={joinRoom}
                disabled={!isNameValid || !isRoomCodeValid}
                className="terminal-button font-mono"
              >
                [JOIN]
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
