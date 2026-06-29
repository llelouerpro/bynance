"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import type { Transaction } from "@/lib/types"
import { formatCurrency, formatTime } from "@/lib/format"

interface Props {
  transactions: Transaction[]
}

export function TransactionsFeed({ transactions }: Props) {
  const recent = [...transactions].reverse()

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Journal de l&apos;IA</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            En attente du premier achat…
          </p>
        ) : (
          <ScrollArea className="h-[300px] pr-3">
            <ul className="space-y-2">
              {recent.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono">ACHAT</Badge>
                    <div>
                      <div className="text-sm font-medium">
                        {t.shares} × {t.ticker}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        @ {formatCurrency(t.price)} · {formatTime(t.timestamp)}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-medium tabular-nums">
                    -{formatCurrency(t.total)}
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
