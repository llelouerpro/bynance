"use client"

import { useSimulation, REFRESH_RATES } from "@/hooks/use-simulation"
import { unrealizedPnL } from "@/lib/portfolio"
import { StatCards } from "@/components/stat-cards"
import { PortfolioValueChart } from "@/components/portfolio-value-chart"
import { Watchlist } from "@/components/watchlist"
import { HoldingsTable } from "@/components/holdings-table"
import { TransactionsFeed } from "@/components/transactions-feed"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Bot, Pause, Play, RotateCcw, StepForward } from "lucide-react"

export default function Home() {
  const sim = useSimulation()
  const pnl = unrealizedPnL(sim.portfolio, sim.companies)

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-none">Bynance</h1>
            <p className="text-xs text-muted-foreground">
              Simulation fictive · une IA trade en temps réel · vous êtes spectateur
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-border p-1">
            <span className="px-2 text-xs text-muted-foreground">Rythme</span>
            {REFRESH_RATES.map((r) => (
              <Button
                key={r.id}
                size="sm"
                variant={sim.rate === r.id ? "default" : "ghost"}
                className="h-7 px-2 text-xs"
                onClick={() => sim.setRate(r.id)}
              >
                {r.label}
              </Button>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={sim.toggleRunning}>
            {sim.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {sim.running ? "Pause" : "Reprendre"}
          </Button>
          <Button size="sm" variant="outline" onClick={sim.step}>
            <StepForward className="h-4 w-4" />
            Tick
          </Button>
          <Button size="sm" variant="ghost" onClick={sim.reset}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant={sim.running ? "default" : "secondary"}>
          {sim.running ? "● en direct" : "⏸ en pause"}
        </Badge>
        <span>{sim.tickCount} ticks simulés</span>
        {sim.lastDecision && (
          <>
            <Separator orientation="vertical" className="h-3" />
            <span>
              Dernière cible :{" "}
              <span className="font-medium text-foreground">{sim.lastDecision.ticker}</span>{" "}
              (score {sim.lastDecision.score.toFixed(1)})
            </span>
          </>
        )}
      </div>

      <StatCards
        totalValue={sim.totalValue}
        cash={sim.portfolio.cash}
        pnl={pnl}
        trades={sim.portfolio.transactions.length}
      />

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PortfolioValueChart data={sim.valueHistory} />
        </div>
        <TransactionsFeed transactions={sim.portfolio.transactions} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4">
        <Watchlist companies={sim.companies} topTicker={sim.lastDecision?.ticker} />
        <HoldingsTable portfolio={sim.portfolio} companies={sim.companies} />
      </div>

      <footer className="mt-8 text-center text-xs text-muted-foreground">
        Données 100% simulées — aucune valeur ni société réelle. Projet de démonstration.
      </footer>
    </main>
  )
}
