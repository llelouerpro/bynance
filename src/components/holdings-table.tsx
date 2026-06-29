"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Company, Holding, Portfolio } from "@/lib/types"
import { formatCurrency, formatPercent, pnlColor } from "@/lib/format"
import { useAnimatedNumber } from "@/hooks/use-animated-number"

function HoldingRow({ holding, company }: { holding: Holding; company?: Company }) {
  const price = company?.price ?? 0
  const value = holding.shares * price
  const cost = holding.avgCost * holding.shares
  const pnl = value - cost
  const pnlPct = cost > 0 ? pnl / cost : 0

  const animPrice = useAnimatedNumber(price)
  const animValue = useAnimatedNumber(value)
  const animPnl = useAnimatedNumber(pnl)

  return (
    <TableRow>
      <TableCell>
        <div className="font-medium">{holding.ticker}</div>
        <div className="text-xs text-muted-foreground">{company?.name}</div>
      </TableCell>
      <TableCell className="text-right tabular-nums">{holding.shares}</TableCell>
      <TableCell className="text-right tabular-nums">{formatCurrency(holding.avgCost)}</TableCell>
      <TableCell className="text-right tabular-nums">{formatCurrency(animPrice)}</TableCell>
      <TableCell className="text-right tabular-nums">{formatCurrency(animValue)}</TableCell>
      <TableCell className={`text-right tabular-nums transition-colors duration-500 ${pnlColor(animPnl)}`}>
        {formatCurrency(animPnl)}
        <span className="block text-xs">{formatPercent(pnlPct)}</span>
      </TableCell>
    </TableRow>
  )
}

interface Props {
  portfolio: Portfolio
  companies: Company[]
}

export function HoldingsTable({ portfolio, companies }: Props) {
  const byTicker = new Map(companies.map((c) => [c.ticker, c]))
  const rows = portfolio.holdings
    .map((h) => ({ holding: h, company: byTicker.get(h.ticker) }))
    .sort((a, b) => {
      const va = a.holding.shares * (a.company?.price ?? 0)
      const vb = b.holding.shares * (b.company?.price ?? 0)
      return vb - va
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Positions détenues</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Aucune position pour l&apos;instant — l&apos;IA n&apos;a pas encore acheté.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Parts</TableHead>
                <TableHead className="text-right">Coût moyen</TableHead>
                <TableHead className="text-right">Prix</TableHead>
                <TableHead className="text-right">Valeur</TableHead>
                <TableHead className="text-right">P&amp;L</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ holding, company }) => (
                <HoldingRow key={holding.ticker} holding={holding} company={company} />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
