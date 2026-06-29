import type { Company, Portfolio, TradeDecision } from "./types"

/** Nombre de points récents utilisés pour estimer le momentum. */
const MOMENTUM_WINDOW = 10

/**
 * Momentum : variation relative du prix sur la fenêtre récente.
 * Ex. +0.05 signifie +5% sur la fenêtre. Renvoie 0 si l'historique est trop court.
 */
export function momentum(history: number[], window: number = MOMENTUM_WINDOW): number {
  if (history.length < 2) return 0
  const recent = history.slice(-window)
  const first = recent[0]
  const last = recent[recent.length - 1]
  if (first <= 0) return 0
  return (last - first) / first
}

/**
 * Volatilité : écart-type des rendements relatifs sur la fenêtre récente.
 * Sert de proxy au « potentiel » (une action qui bouge a du potentiel de hausse).
 */
export function volatility(history: number[], window: number = MOMENTUM_WINDOW): number {
  if (history.length < 3) return 0
  const recent = history.slice(-window)
  const returns: number[] = []
  for (let i = 1; i < recent.length; i++) {
    if (recent[i - 1] > 0) returns.push((recent[i] - recent[i - 1]) / recent[i - 1])
  }
  if (returns.length === 0) return 0
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length
  return Math.sqrt(variance)
}

/**
 * Score d'attractivité d'une action pour l'IA.
 * Combine momentum (rentabilité observée) et volatilité (potentiel).
 * Un momentum positif fort augmente fortement le score ; un peu de volatilité
 * est valorisée comme du potentiel.
 */
export function scoreCompany(company: Company): number {
  const m = momentum(company.history)
  const v = volatility(company.history)
  return m * 100 + v * 20
}

/**
 * Décision d'achat de l'IA.
 * Classe toutes les actions par score décroissant, puis choisit la première
 * dont au moins une part est finançable avec le budget alloué et le cash dispo.
 * Renvoie `null` si rien n'est abordable.
 */
export function decideTrade(
  portfolio: Portfolio,
  companies: Company[],
  opts: { budgetPerTrade: number }
): TradeDecision | null {
  const budget = Math.min(opts.budgetPerTrade, portfolio.cash)
  if (budget <= 0) return null

  const ranked = [...companies]
    .map((c) => ({ company: c, score: scoreCompany(c) }))
    .sort((a, b) => b.score - a.score)

  for (const { company, score } of ranked) {
    const shares = Math.floor(budget / company.price)
    if (shares >= 1) {
      return { ticker: company.ticker, shares, price: company.price, score }
    }
  }
  return null
}
