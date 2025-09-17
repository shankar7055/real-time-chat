"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface RoomValidatorProps {
  roomId: string
  userName: string
  children: React.ReactNode
}

export function RoomValidator({ roomId, userName, children }: RoomValidatorProps) {
  const [isValidating, setIsValidating] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Validate room and user
    const validateRoom = () => {
      if (!roomId || roomId.length < 3) {
        setError("[ERROR] INVALID ROOM CODE - MIN 3 CHARS REQUIRED")
        return
      }

      if (!userName || userName.trim().length === 0) {
        setError("[ERROR] USERNAME REQUIRED FOR ROOM ACCESS")
        return
      }

      if (userName.trim().length > 50) {
        setError("[ERROR] USERNAME TOO LONG - MAX 50 CHARS")
        return
      }

      // Room validation passed
      setIsValidating(false)
    }

    validateRoom()
  }, [roomId, userName])

  const goBack = () => {
    router.push("/")
  }

  if (isValidating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 scan-lines crt-flicker">
        <Card className="w-full max-w-md terminal-border">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center">
              <div className="ascii-art terminal-glow mb-4">
                {`    ╔═══════════════════════════╗
    ║      CONNECTING...        ║
    ║    ████████████████       ║
    ╚═══════════════════════════╝`}
              </div>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
            <p className="text-center text-muted-foreground mt-4 font-mono">[SYSTEM] ESTABLISHING CONNECTION...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 scan-lines crt-flicker">
        <Card className="w-full max-w-md terminal-border">
          <CardHeader className="text-center">
            <div className="ascii-art terminal-glow text-destructive mb-2">
              {`    ╔═══════════════════════════╗
    ║        [ERROR]            ║
    ║    ACCESS DENIED          ║
    ╚═══════════════════════════╝`}
            </div>
            <CardTitle className="font-mono terminal-glow text-destructive">CONNECTION FAILED</CardTitle>
            <CardDescription className="font-mono text-muted-foreground">{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={goBack} className="w-full terminal-button font-mono bg-transparent" variant="outline">
              [RETURN_TO_MAIN]
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
