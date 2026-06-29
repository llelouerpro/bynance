import { describe, it, expect } from "vitest"
import { momentum, scoreCompany, decideTrade } from "@/lib/strategy"
import { createPortfolio } from "@/lib/portfolio"
import type { Company } from "@/lib/types"

function company(ticker: string, history: number[]): Company {
  return {
    id: ticker,
    ticker,
    name: ticker,
    sector: "test",
    price: history[history.length - 1],
    history,
  }
}

describe("strategy / AI decisions", () => {
  it("momentum est positif pour une tendance haussière", () => {
    expect(momentum([100, 101, 102, 103, 104, 105])).toBeGreaterThan(0)
  })

  it("momentum est négatif pour une tendance baissière", () => {
    expect(momentum([105, 104, 103, 102, 101, 100])).toBeLessThan(0)
  })

  it("scoreCompany classe le momentum fort au-dessus du momentum faible", () => {
    const strong = company("UP", [100, 105, 110, 115, 120, 130])
    const weak = company("DOWN", [130, 125, 120, 115, 110, 100])
    expect(scoreCompany(strong)).toBeGreaterThan(scoreCompany(weak))
  })

  it("decideTrade choisit l'action au meilleur score parmi les abordables", () => {
    const winner = company("WIN", [100, 110, 120, 130, 140, 150])
    const loser = company("LOSE", [150, 140, 130, 120, 110, 100])
    const portfolio = createPortfolio(10_000)
    const decision = decideTrade(portfolio, [loser, winner], { budgetPerTrade: 2_000 })
    expect(decision?.ticker).toBe("WIN")
    expect(decision!.shares).toBeGreaterThanOrEqual(1)
  })

  it("decideTrade renvoie null si le cash est insuffisant pour une seule part", () => {
    const expensive = company("RICH", [9000, 9500, 10_000, 10_500, 11_000])
    const portfolio = createPortfolio(500)
    const decision = decideTrade(portfolio, [expensive], { budgetPerTrade: 2_000 })
    expect(decision).toBeNull()
  })

  it("decideTrade respecte le budget par trade", () => {
    const c = company("BUDG", [10, 10, 10, 10, 10])
    const portfolio = createPortfolio(10_000)
    const decision = decideTrade(portfolio, [c], { budgetPerTrade: 100 })
    // budget 100 / prix 10 => 10 parts max
    expect(decision?.shares).toBe(10)
  })
})
