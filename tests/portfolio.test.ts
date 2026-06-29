import { describe, it, expect } from "vitest"
import {
  buy,
  createPortfolio,
  totalValue,
  unrealizedPnL,
  holdingValue,
  STARTING_CASH,
} from "@/lib/portfolio"
import type { Company } from "@/lib/types"

function company(ticker: string, price: number): Company {
  return { id: ticker, ticker, name: ticker, sector: "test", price, history: [price] }
}

describe("portfolio / achat de bourse", () => {
  it("crée un portefeuille avec le cash de départ", () => {
    const p = createPortfolio()
    expect(p.cash).toBe(STARTING_CASH)
    expect(p.holdings).toEqual([])
    expect(p.transactions).toEqual([])
  })

  it("buy décrémente le cash du bon montant et enregistre la transaction", () => {
    const p = createPortfolio(1_000)
    const next = buy(p, company("ACME", 50), 4, 1000)
    expect(next.cash).toBe(800) // 1000 - 4*50
    expect(next.holdings).toHaveLength(1)
    expect(next.holdings[0]).toMatchObject({ ticker: "ACME", shares: 4, avgCost: 50 })
    expect(next.transactions).toHaveLength(1)
    expect(next.transactions[0]).toMatchObject({ ticker: "ACME", shares: 4, price: 50, total: 200 })
  })

  it("buy est pur : n'altère pas le portefeuille d'origine", () => {
    const p = createPortfolio(1_000)
    buy(p, company("ACME", 50), 4)
    expect(p.cash).toBe(1_000)
    expect(p.holdings).toHaveLength(0)
  })

  it("recalcule le coût moyen après plusieurs achats du même ticker", () => {
    let p = createPortfolio(10_000)
    p = buy(p, company("ACME", 100), 10) // 10 @ 100
    p = buy(p, company("ACME", 200), 10) // 10 @ 200
    const h = p.holdings.find((x) => x.ticker === "ACME")!
    expect(h.shares).toBe(20)
    expect(h.avgCost).toBeCloseTo(150) // (1000 + 2000) / 20
  })

  it("refuse l'achat si le cash est insuffisant (aucune mutation)", () => {
    const p = createPortfolio(100)
    const next = buy(p, company("ACME", 50), 5) // coûte 250 > 100
    expect(next).toBe(p)
    expect(next.cash).toBe(100)
    expect(next.holdings).toHaveLength(0)
  })

  it("refuse un nombre de parts inférieur à 1", () => {
    const p = createPortfolio(1_000)
    const next = buy(p, company("ACME", 50), 0)
    expect(next).toBe(p)
  })

  it("totalValue = cash + valeur de marché des positions", () => {
    let p = createPortfolio(1_000)
    const acme = company("ACME", 50)
    p = buy(p, acme, 10) // dépense 500, reste 500 cash, 10 parts
    const priced = company("ACME", 60) // le prix monte à 60
    expect(holdingValue(p.holdings[0], priced)).toBe(600)
    expect(totalValue(p, [priced])).toBe(1_100) // 500 cash + 600
  })

  it("unrealizedPnL reflète la plus-value latente", () => {
    let p = createPortfolio(1_000)
    p = buy(p, company("ACME", 50), 10) // coût 500
    const up = company("ACME", 70) // +20/part
    expect(unrealizedPnL(p, [up])).toBeCloseTo(200) // (700 - 500)

    const down = company("ACME", 40) // -10/part
    expect(unrealizedPnL(p, [down])).toBeCloseTo(-100) // (400 - 500)
  })
})
