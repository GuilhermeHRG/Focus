"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface StudySession {
  id: string
  subject: string
  durationSeconds: number
  createdAt: { toDate: () => Date }
}

interface StudyChartProps {
  sessions: StudySession[]
}

export function StudyChart({ sessions }: StudyChartProps) {
  const dailyData = sessions.reduce<Record<string, number>>((acc, session) => {
    const date = session.createdAt.toDate()
    const key = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}`
    acc[key] = (acc[key] || 0) + session.durationSeconds
    return acc
  }, {})

  const chartData = Object.entries(dailyData)
    .map(([date, totalSeconds]) => ({
      date,
      minutos: Math.round(totalSeconds / 60),
    }))
    .slice(-7)

  if (chartData.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Progresso Semanal
        </h2>
        <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
          Nenhuma sessao registrada ainda.
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Progresso Semanal
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} barCategoryGap="25%">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            unit="m"
            width={40}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted))", radius: 8 }}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "12px",
              color: "hsl(var(--card-foreground))",
              fontSize: "13px",
              boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            }}
            formatter={(value: number) => [`${value} min`, "Tempo"]}
          />
          <Bar dataKey="minutos" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
