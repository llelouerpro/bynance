export interface Company {
  id: string
  ticker: string
  name: string
  sector: string
  /** Prix courant de l'action. Toujours > 0. */
  price: number
  /** Historique des prix, du plus ancien au plus récent. Le dernier === price. */
  history: number[]
}

export interface Holding {
  ticker: string
  shares: number
  /** Coût moyen d'acquisition par action. */
  avgCost: number
}

export interface Transaction {
  id: string
  ticker: string
  shares: number
  /** Prix unitaire au moment de l'achat. */
  price: number
  /** Montant total dépensé (shares * price). */
  total: number
  /** Timestamp epoch (ms). */
  timestamp: number
}

export interface Portfolio {
  cash: number
  holdings: Holding[]
  transactions: Transaction[]
}

/** Point de la courbe de valeur totale du portefeuille dans le temps. */
export interface ValuePoint {
  timestamp: number
  value: number
}

/** Décision d'achat émise par l'IA. */
export interface TradeDecision {
  ticker: string
  shares: number
  price: number
  /** Score attribué par l'IA à l'action choisie. */
  score: number
}
