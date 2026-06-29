"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, formatPercent, pnlColor } from "@/lib/format"
import { STARTING_CASH } from "@/lib/portfolio"
import { useAnimatedNumber } from "@/hooks/use-animated-number"
import { TrendingUp, Wallet, PiggyBank, Receipt } from "lucide-react"

interface Props {
  totalValue: number
  cash: number
  pnl: number
  trades: number
}

export function StatCards({ totalValue, cash, pnl, trades }: Props) {
  const animTotal = useAnimatedNumber(totalValue)
  const animCash = useAnimatedNumber(cash)
  const animPnl = useAnimatedNumber(pnl)
  const pnlPct = STARTING_CASH > 0 ? (animTotal - STARTING_CASH) / STARTING_CASH : 0

  const items = [
    {
      label: "Valeur totale",
      value: formatCurrency(animTotal),
      sub: `${formatPercent(pnlPct)} depuis le départ`,
      subClass: pnlColor(pnlPct),
      icon: Wallet,
    },
    {
      label: "Liquidités",
      value: formatCurrency(animCash),
      sub: "disponible pour l'IA",
      subClass: "text-muted-foreground",
      icon: PiggyBank,
    },
    {
      label: "Plus-value latente",
      value: formatCurrency(animPnl),
      sub: animPnl >= 0 ? "positions en gain" : "positions en perte",
      subClass: pnlColor(animPnl),
      icon: TrendingUp,
    },
    {
      label: "Transactions",
      value: String(trades),
      sub: "achats réalisés par l'IA",
      subClass: "text-muted-foreground",
      icon: Receipt,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
            <item.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tabular-nums">{item.value}</div>
            <p className={`text-xs transition-colors duration-500 ${item.subClass}`}>{item.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
