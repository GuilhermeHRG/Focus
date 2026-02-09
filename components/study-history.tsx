"use client"

import { Clock, Trash2 } from "lucide-react"
import { doc, deleteDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface StudySession {
  id: string
  subject: string
  durationSeconds: number
  createdAt: { toDate: () => Date }
}

interface StudyHistoryProps {
  sessions: StudySession[]
  onSessionDeleted: () => void
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}min`
  return `${m}min`
}

export function StudyHistory({ sessions, onSessionDeleted }: StudyHistoryProps) {
  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "study_sessions", id))
      onSessionDeleted()
    } catch (error) {
      console.error("Erro ao deletar:", error)
    }
  }

  const totalMinutes = Math.round(sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60)
  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMin = totalMinutes % 60

  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Sessoes Recentes
        </h2>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {totalHours > 0 ? `${totalHours}h ${remainingMin}m total` : `${totalMinutes}m total`}
        </span>
      </div>

      {sessions.length === 0 ? (
        <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
          Nenhuma sessao ainda.
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="group flex items-center justify-between rounded-xl border border-transparent bg-muted/50 px-4 py-3 transition-all hover:border-border hover:bg-muted"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-foreground">{session.subject}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDuration(session.durationSeconds)}
                    {" \u00B7 "}
                    {session.createdAt.toDate().toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(session.id)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                aria-label={`Deletar sessao de ${session.subject}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
