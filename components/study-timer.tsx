"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { collection, addDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Play, Square, RotateCcw, Save } from "lucide-react"

function formatTime(seconds: number): { h: string; m: string; s: string } {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return {
    h: h.toString().padStart(2, "0"),
    m: m.toString().padStart(2, "0"),
    s: s.toString().padStart(2, "0"),
  }
}

interface StudyTimerProps {
  onSessionSaved: () => void
}

export function StudyTimer({ onSessionSaved }: StudyTimerProps) {
  const [subject, setSubject] = useState("")
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const progress = Math.min((seconds % 3600) / 3600, 1)
  const circumference = 2 * Math.PI * 140
  const strokeOffset = circumference - progress * circumference

  const start = useCallback(() => {
    if (!subject.trim()) return
    setIsRunning(true)
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)
  }, [subject])

  const stop = useCallback(() => {
    setIsRunning(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    stop()
    setSeconds(0)
  }, [stop])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const saveSession = async () => {
    if (seconds === 0 || !subject.trim()) return
    setIsSaving(true)
    try {
      await addDoc(collection(db, "study_sessions"), {
        subject: subject.trim(),
        durationSeconds: seconds,
        createdAt: Timestamp.now(),
      })
      reset()
      setSubject("")
      onSessionSaved()
    } catch (error) {
      console.error("Erro ao salvar:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const time = formatTime(seconds)

  return (
    <section className="flex flex-col items-center gap-8">
      {/* Subject input */}
      <div className="w-full max-w-xs">
        <input
          type="text"
          placeholder="O que vai estudar?"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={isRunning}
          className="w-full rounded-full border border-border bg-card px-5 py-3 text-center text-sm font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 transition-all"
        />
      </div>

      {/* Circular timer */}
      <div className="relative flex items-center justify-center">
        <svg width="320" height="320" viewBox="0 0 320 320" className="drop-shadow-lg">
          {/* Background track */}
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="6"
          />
          {/* Progress ring */}
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
            className="transition-all duration-1000 ease-linear"
            transform="rotate(-90 160 160)"
          />
          {/* Tick marks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const angle = (i * 6 - 90) * (Math.PI / 180)
            const isMajor = i % 5 === 0
            const innerR = isMajor ? 122 : 128
            const outerR = 133
            return (
              <line
                key={i}
                x1={160 + innerR * Math.cos(angle)}
                y1={160 + innerR * Math.sin(angle)}
                x2={160 + outerR * Math.cos(angle)}
                y2={160 + outerR * Math.sin(angle)}
                stroke={isMajor ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))"}
                strokeWidth={isMajor ? 2 : 1}
                opacity={isMajor ? 0.6 : 0.25}
              />
            )
          })}
        </svg>

        {/* Time display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-6xl font-bold tracking-tight text-foreground md:text-7xl">{time.h}</span>
            <span className="text-3xl font-light text-primary md:text-4xl">:</span>
            <span className="text-6xl font-bold tracking-tight text-foreground md:text-7xl">{time.m}</span>
            <span className="text-3xl font-light text-primary md:text-4xl">:</span>
            <span className="text-6xl font-bold tracking-tight text-foreground md:text-7xl">{time.s}</span>
          </div>
          {isRunning && (
            <span className="mt-2 text-xs font-medium uppercase tracking-widest text-primary animate-pulse">
              Focando
            </span>
          )}
          {!isRunning && seconds > 0 && (
            <span className="mt-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Pausado
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {!isRunning ? (
          <button
            onClick={start}
            disabled={!subject.trim()}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:scale-105 hover:shadow-xl hover:shadow-primary/30 active:scale-95 disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
            aria-label="Iniciar"
          >
            <Play className="h-6 w-6 ml-0.5" />
          </button>
        ) : (
          <button
            onClick={stop}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-lg shadow-destructive/25 transition-all hover:scale-105 active:scale-95"
            aria-label="Parar"
          >
            <Square className="h-5 w-5" />
          </button>
        )}

        <button
          onClick={reset}
          disabled={seconds === 0 && !isRunning}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-95 disabled:opacity-30"
          aria-label="Resetar"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          onClick={saveSession}
          disabled={seconds === 0 || isSaving}
          className="flex h-11 items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-5 text-sm font-medium text-primary transition-all hover:bg-primary/20 active:scale-95 disabled:opacity-30"
          aria-label="Salvar sessao"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </section>
  )
}
