import { describe, it, expect } from "vitest"
import { createCompanies, nextPrice, tickMarket, MAX_HISTORY } from "@/lib/market"
import { createRng } from "@/lib/rng"

describe("market simulation", () => {
  it("crée un univers d'actions cohérent", () => {
    const companies = createCompanies()
    expect(companies.length).toBeGreaterThanOrEqual(10)
    for (const c of companies) {
      expect(c.price).toBeGreaterThan(0)
      expect(c.history).toEqual([c.price])
    }
  })

  it("nextPrice est déterministe pour une même seed", () => {
    const a = nextPrice(100, createRng(42))
    const b = nextPrice(100, createRng(42))
    expect(a).toBe(b)
  })

  it("nextPrice produit des séquences différentes pour des seeds différentes", () => {
    const a = nextPrice(100, createRng(1))
    const b = nextPrice(100, createRng(2))
    expect(a).not.toBe(b)
  })

  it("le prix reste strictement positif même après de nombreux ticks", () => {
    const rng = createRng(7)
    let price = 5
    for (let i = 0; i < 500; i++) {
      price = nextPrice(price, rng, { drift: -0.05, volatility: 0.2 })
      expect(price).toBeGreaterThan(0)
    }
  })

  it("tickMarket fait grandir l'historique sans muter l'entrée", () => {
    const companies = createCompanies()
    const next = tickMarket(companies, createRng(3))
    expect(next[0].history.length).toBe(2)
    expect(companies[0].history.length).toBe(1) // entrée inchangée
    expect(next[0].history[next[0].history.length - 1]).toBe(next[0].price)
  })

  it("tickMarket est déterministe pour une même seed", () => {
    const companies = createCompanies()
    const a = tickMarket(companies, createRng(99))
    const b = tickMarket(companies, createRng(99))
    expect(a.map((c) => c.price)).toEqual(b.map((c) => c.price))
  })

  it("l'historique est tronqué à MAX_HISTORY", () => {
    let companies = createCompanies()
    const rng = createRng(11)
    for (let i = 0; i < MAX_HISTORY + 50; i++) {
      companies = tickMarket(companies, rng)
    }
    expect(companies[0].history.length).toBe(MAX_HISTORY)
  })
})
