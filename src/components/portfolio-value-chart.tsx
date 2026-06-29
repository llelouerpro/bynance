"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { ValuePoint } from "@/lib/types"
import { formatCurrency, formatTime } from "@/lib/format"

const config = {
  value: { label: "Valeur du portefeuille", color: "var(--chart-1)" },
} satisfies ChartConfig

interface Props {
  data: ValuePoint[]
}

export function PortfolioValueChart({ data }: Props) {
  const chartData = data.map((p) => ({ time: formatTime(p.timestamp), value: p.value }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Évolution du portefeuille</CardTitle>
        <CardDescription>Valeur totale (liquidités + positions) à chaque décision de l&apos;IA</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[260px] w-full">
          <AreaChart data={chartData} margin={{ left: 4, right: 12, top: 8 }}>
            <defs>
              <linearGradient id="fillValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              minTickGap={40}
              tickMargin={8}
              fontSize={11}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={70}
              fontSize={11}
              domain={["auto", "auto"]}
              tickFormatter={(v) => formatCurrency(v as number)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatCurrency(value as number)}
                />
              }
            />
            <Area
              dataKey="value"
              type="monotone"
              stroke="var(--color-value)"
              fill="url(#fillValue)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
