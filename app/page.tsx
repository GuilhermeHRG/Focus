"use client"

import { useEffect, useState, useCallback } from "react"
import { collection, query, orderBy, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { StudyTimer } from "@/components/study-timer"
import { StudyChart } from "@/components/study-chart"
import { StudyHistory } from "@/components/study-history"
import { ThemeToggle } from "@/components/theme-toggle"
import { Timer } from "lucide-react"

interface StudySession {
  id: string
  subject: string
  durationSeconds: number
  createdAt: { toDate: () => Date }
}

export default function Page() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)

  const fetchSessions = useCallback(async () => {
    try {
      const q = query(collection(db, "study_sessions"), orderBy("createdAt", "desc"))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as StudySession[]
      setSessions(data)
    } catch (error) {
      console.error("Erro ao buscar sessoes:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions()
  }, [fetchSessions])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Timer className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">Focus</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-10">
        <StudyTimer onSessionSaved={fetchSessions} />

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <>
            <StudyChart sessions={[...sessions].reverse()} />
            <StudyHistory sessions={sessions} onSessionDeleted={fetchSessions} />
          </>
        )}
      </main>
    </div>
  )
}
