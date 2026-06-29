"use client"

import { Area, AreaChart } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import type { Company } from "@/lib/types"
import { momentum, scoreCompany } from "@/lib/strategy"
import { formatCurrency, formatPercent, pnlColor } from "@/lib/format"
import { useAnimatedNumber } from "@/hooks/use-animated-number"

const config = {
  price: { label: "Prix", color: "var(--chart-1)" },
} satisfies ChartConfig

function Sparkline({ history, up }: { history: number[]; up: boolean }) {
  const data = history.slice(-30).map((price, i) => ({ i, price }))
  const color = up ? "var(--chart-2)" : "var(--chart-5)"
  return (
    <ChartContainer config={config} className="h-12 w-full">
      <AreaChart data={data} margin={{ top: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={`spark-${up ? "up" : "down"}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          dataKey="price"
          type="monotone"
          stroke={color}
          fill={`url(#spark-${up ? "up" : "down"})`}
          strokeWidth={1.5}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  )
}

function WatchlistItem({ company, isTarget }: { company: Company; isTarget: boolean }) {
  const m = momentum(company.history)
  const up = m >= 0
  const animPrice = useAnimatedNumber(company.price)

  return (
    <div
      className={`rounded-lg border p-3 transition-colors duration-500 ${
        isTarget ? "border-primary/60 bg-primary/5" : "border-border"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">{company.ticker}</span>
            {isTarget && (
              <Badge variant="default" className="text-[10px]">
                cible IA
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{company.name}</p>
        </div>
        <div className="text-right">
          <div className="font-medium tabular-nums">{formatCurrency(animPrice)}</div>
          <div className={`text-xs tabular-nums transition-colors duration-500 ${pnlColor(m)}`}>
            {formatPercent(m)}
          </div>
        </div>
      </div>
      <div className="mt-2">
        <Sparkline history={company.history} up={up} />
      </div>
      <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{company.sector}</span>
        <span>score {scoreCompany(company).toFixed(1)}</span>
      </div>
    </div>
  )
}

interface Props {
  companies: Company[]
  topTicker?: string
}

export function Watchlist({ companies, topTicker }: Props) {
  const ranked = [...companies].sort((a, b) => scoreCompany(b) - scoreCompany(a))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Marché surveillé par l&apos;IA</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ranked.map((c) => (
          <WatchlistItem key={c.ticker} company={c} isTarget={c.ticker === topTicker} />
        ))}
      </CardContent>
    </Card>
  )
}
