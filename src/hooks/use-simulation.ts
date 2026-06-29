"use client"

import { useCallback, useEffect, useState } from "react"
import type { Company, Portfolio, TradeDecision, ValuePoint } from "@/lib/types"
import { createCompanies, tickMarket } from "@/lib/market"
import { decideTrade } from "@/lib/strategy"
import { buy, createPortfolio, totalValue, STARTING_CASH } from "@/lib/portfolio"

/** Budget maximum alloué à chaque achat. */
const BUDGET_PER_TRADE = 1_500

/** Nombre max de points conservés pour la courbe de valeur. */
const MAX_VALUE_POINTS = 240

/** L'IA prend une décision d'achat tous les N rafraîchissements de prix. */
const TRADE_EVERY_TICKS = 3

/** Rythmes de rafraîchissement temps réel proposés au spectateur. */
export const REFRESH_RATES = [
  { id: "slow", label: "Lent", ms: 2000 },
  { id: "normal", label: "Normal", ms: 1000 },
  { id: "fast", label: "Rapide", ms: 400 },
] as const
export type RefreshRate = (typeof REFRESH_RATES)[number]["id"]

const DEFAULT_RATE: RefreshRate = "normal"

function rateToMs(rate: RefreshRate): number {
  return REFRESH_RATES.find((r) => r.id === rate)?.ms ?? 1000
}

const STORAGE_KEY = "bynance-sim-v1"

interface PersistedState {
  companies: Company[]
  portfolio: Portfolio
  valueHistory: ValuePoint[]
  lastDecision: TradeDecision | null
  tickCount: number
}

function freshState(): PersistedState {
  const companies = createCompanies()
  const portfolio = createPortfolio(STARTING_CASH)
  return {
    companies,
    portfolio,
    valueHistory: [{ timestamp: Date.now(), value: totalValue(portfolio, companies) }],
    lastDecision: null,
    tickCount: 0,
  }
}

function load(): PersistedState {
  if (typeof window === "undefined") return freshState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const parsed = JSON.parse(raw) as PersistedState
    if (!parsed.companies?.length || !parsed.portfolio) return freshState()
    return parsed
  } catch {
    return freshState()
  }
}

export interface SimulationState {
  companies: Company[]
  portfolio: Portfolio
  valueHistory: ValuePoint[]
  lastDecision: TradeDecision | null
  tickCount: number
  totalValue: number
  rate: RefreshRate
  running: boolean
  ready: boolean
  setRate: (r: RefreshRate) => void
  toggleRunning: () => void
  reset: () => void
  /** Force un tick immédiat (utile pour observer sans attendre). */
  step: () => void
}

export function useSimulation(): SimulationState {
  const [state, setState] = useState<PersistedState>(freshState)
  const [ready, setReady] = useState(false)
  const [rate, setRate] = useState<RefreshRate>(DEFAULT_RATE)
  const [running, setRunning] = useState(true)

  // Chargement depuis localStorage côté client uniquement (évite tout mismatch SSR).
  // Synchronisation avec un store externe : le setState au montage est intentionnel.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(load())
    setReady(true)
  }, [])

  // Persistance à chaque changement d'état (après hydratation).
  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // quota dépassé / mode privé : on ignore silencieusement
    }
  }, [state, ready])

  const step = useCallback(() => {
    setState((prev) => {
      const tickCount = prev.tickCount + 1
      // Les prix bougent à chaque tick (temps réel).
      const companies = tickMarket(prev.companies, { next: () => Math.random() })

      // L'IA ne décide d'un achat que périodiquement, pour laisser le temps
      // d'observer les prix évoluer entre deux trades.
      let portfolio = prev.portfolio
      let lastDecision = prev.lastDecision
      if (tickCount % TRADE_EVERY_TICKS === 0) {
        const decision = decideTrade(prev.portfolio, companies, {
          budgetPerTrade: BUDGET_PER_TRADE,
        })
        if (decision) {
          const company = companies.find((c) => c.ticker === decision.ticker)
          if (company) {
            portfolio = buy(portfolio, company, decision.shares)
            lastDecision = decision
          }
        }
      }

      const value = totalValue(portfolio, companies)
      const valueHistory = [
        ...prev.valueHistory,
        { timestamp: Date.now(), value },
      ].slice(-MAX_VALUE_POINTS)
      return { companies, portfolio, valueHistory, lastDecision, tickCount }
    })
  }, [])

  // Boucle de simulation. L'intervalle effectif dépend de la vitesse choisie.
  // `step` est stable (useCallback sans dépendances), on peut l'utiliser directement.
  useEffect(() => {
    if (!ready || !running) return
    const id = window.setInterval(() => step(), rateToMs(rate))
    return () => window.clearInterval(id)
  }, [ready, running, rate, step])

  const reset = useCallback(() => {
    const next = freshState()
    setState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }, [])

  return {
    companies: state.companies,
    portfolio: state.portfolio,
    valueHistory: state.valueHistory,
    lastDecision: state.lastDecision,
    tickCount: state.tickCount,
    totalValue: totalValue(state.portfolio, state.companies),
    rate,
    running,
    ready,
    setRate,
    toggleRunning: () => setRunning((r) => !r),
    reset,
    step,
  }
}
