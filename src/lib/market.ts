import type { Company } from "./types"
import { createRng, gaussian, type Rng } from "./rng"

/** Nombre de points d'historique conservés par action. */
export const MAX_HISTORY = 120

interface CompanySeed {
  ticker: string
  name: string
  sector: string
  price: number
  /** Dérive journalière moyenne (tendance de fond). */
  drift: number
  /** Volatilité (amplitude des variations). */
  volatility: number
}

/** Entreprises fictives. Aucune ne correspond à une société réelle. */
const SEEDS: CompanySeed[] = [
  { ticker: "NVTX", name: "Novatex Dynamics", sector: "Semi-conducteurs", price: 142.5, drift: 0.0009, volatility: 0.03 },
  { ticker: "AQUA", name: "AquaVerde Energy", sector: "Énergie", price: 58.2, drift: 0.0004, volatility: 0.025 },
  { ticker: "HELX", name: "Helix Biolabs", sector: "Biotech", price: 89.9, drift: 0.0011, volatility: 0.045 },
  { ticker: "ORBT", name: "Orbital Freight", sector: "Logistique", price: 34.1, drift: 0.0002, volatility: 0.02 },
  { ticker: "LMND", name: "Lumenda Retail", sector: "Distribution", price: 21.75, drift: 0.0001, volatility: 0.018 },
  { ticker: "ZPHR", name: "Zephyr Mobility", sector: "Automobile", price: 76.4, drift: 0.0007, volatility: 0.038 },
  { ticker: "CRSP", name: "Corsair Payments", sector: "Fintech", price: 112.3, drift: 0.0008, volatility: 0.033 },
  { ticker: "TERA", name: "Terranova Mining", sector: "Matières premières", price: 47.6, drift: -0.0001, volatility: 0.028 },
  { ticker: "VELO", name: "Velocity Cloud", sector: "Cloud", price: 198.0, drift: 0.0012, volatility: 0.04 },
  { ticker: "AMBR", name: "Amber Foods", sector: "Agroalimentaire", price: 29.3, drift: 0.0002, volatility: 0.015 },
  { ticker: "PIXL", name: "Pixelworks Media", sector: "Médias", price: 63.8, drift: 0.0005, volatility: 0.036 },
  { ticker: "FORT", name: "Fortify Security", sector: "Cybersécurité", price: 154.2, drift: 0.001, volatility: 0.034 },
]

/** Construit l'univers d'actions initial (état frais). */
export function createCompanies(): Company[] {
  return SEEDS.map((s) => ({
    id: s.ticker,
    ticker: s.ticker,
    name: s.name,
    sector: s.sector,
    price: s.price,
    history: [s.price],
  }))
}

const DRIFT: Record<string, number> = Object.fromEntries(SEEDS.map((s) => [s.ticker, s.drift]))
const VOL: Record<string, number> = Object.fromEntries(SEEDS.map((s) => [s.ticker, s.volatility]))

/**
 * Calcule le prochain prix via une marche aléatoire géométrique.
 * Le résultat est strictement positif et arrondi à 2 décimales.
 */
export function nextPrice(
  price: number,
  rng: Rng,
  opts: { drift?: number; volatility?: number } = {}
): number {
  const drift = opts.drift ?? 0.0005
  const volatility = opts.volatility ?? 0.03
  const shock = drift + volatility * gaussian(rng)
  const next = price * Math.exp(shock)
  return Math.max(0.01, Math.round(next * 100) / 100)
}

/**
 * Avance le marché d'un cran : renvoie un nouveau tableau d'entreprises
 * dont les prix ont évolué et l'historique a été complété (tronqué à MAX_HISTORY).
 * Fonction pure — n'altère pas l'entrée.
 */
export function tickMarket(companies: Company[], rng: Rng): Company[] {
  return companies.map((c) => {
    const price = nextPrice(c.price, rng, {
      drift: DRIFT[c.ticker],
      volatility: VOL[c.ticker],
    })
    const history = [...c.history, price].slice(-MAX_HISTORY)
    return { ...c, price, history }
  })
}

/** Raccourci pratique : crée un Rng à partir d'une seed numérique. */
export { createRng }
