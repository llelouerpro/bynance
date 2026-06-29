import type { Company, Holding, Portfolio, Transaction } from "./types"

/** Cash de départ du portefeuille (USD fictifs). */
export const STARTING_CASH = 10_000

export function createPortfolio(cash: number = STARTING_CASH): Portfolio {
  return { cash, holdings: [], transactions: [] }
}

/** Coût total engagé (somme avgCost * shares) sur l'ensemble des positions. */
export function costBasis(portfolio: Portfolio): number {
  return portfolio.holdings.reduce((sum, h) => sum + h.avgCost * h.shares, 0)
}

/** Valeur de marché courante d'une position. */
export function holdingValue(holding: Holding, company: Company): number {
  return holding.shares * company.price
}

/** Valeur totale du portefeuille : cash + valeur de marché des positions. */
export function totalValue(portfolio: Portfolio, companies: Company[]): number {
  const byTicker = new Map(companies.map((c) => [c.ticker, c]))
  const positions = portfolio.holdings.reduce((sum, h) => {
    const company = byTicker.get(h.ticker)
    return sum + (company ? holdingValue(h, company) : 0)
  }, 0)
  return portfolio.cash + positions
}

/** Plus/moins-value latente : valeur de marché des positions − coût engagé. */
export function unrealizedPnL(portfolio: Portfolio, companies: Company[]): number {
  const byTicker = new Map(companies.map((c) => [c.ticker, c]))
  return portfolio.holdings.reduce((sum, h) => {
    const company = byTicker.get(h.ticker)
    if (!company) return sum
    return sum + (holdingValue(h, company) - h.avgCost * h.shares)
  }, 0)
}

let txCounter = 0
function makeTxId(timestamp: number): string {
  txCounter += 1
  return `tx-${timestamp}-${txCounter}`
}

/**
 * Achète `shares` actions de `company`.
 * Fonction pure : renvoie un NOUVEAU portefeuille, sans muter l'entrée.
 * Rejette (renvoie l'objet inchangé) si shares < 1 ou si le cash est insuffisant.
 * Le coût moyen (avgCost) d'une position existante est recalculé par moyenne pondérée.
 */
export function buy(
  portfolio: Portfolio,
  company: Company,
  shares: number,
  timestamp: number = Date.now()
): Portfolio {
  if (shares < 1) return portfolio
  const cost = shares * company.price
  if (cost > portfolio.cash) return portfolio

  const existing = portfolio.holdings.find((h) => h.ticker === company.ticker)
  let holdings: Holding[]
  if (existing) {
    const totalShares = existing.shares + shares
    const totalCost = existing.avgCost * existing.shares + cost
    const updated: Holding = {
      ticker: existing.ticker,
      shares: totalShares,
      avgCost: totalCost / totalShares,
    }
    holdings = portfolio.holdings.map((h) => (h.ticker === company.ticker ? updated : h))
  } else {
    holdings = [...portfolio.holdings, { ticker: company.ticker, shares, avgCost: company.price }]
  }

  const transaction: Transaction = {
    id: makeTxId(timestamp),
    ticker: company.ticker,
    shares,
    price: company.price,
    total: cost,
    timestamp,
  }

  return {
    cash: portfolio.cash - cost,
    holdings,
    transactions: [...portfolio.transactions, transaction],
  }
}
