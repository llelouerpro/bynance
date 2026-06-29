/**
 * Générateur pseudo-aléatoire déterministe (mulberry32).
 * À partir d'une même seed, produit toujours la même séquence — indispensable
 * pour rendre la simulation de marché reproductible dans les tests.
 */
export interface Rng {
  /** Retourne un float dans [0, 1). */
  next(): number
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return {
    next() {
      a |= 0
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    },
  }
}

/** Tirage gaussien centré réduit (Box-Muller) à partir d'un Rng. */
export function gaussian(rng: Rng): number {
  let u = 0
  let v = 0
  while (u === 0) u = rng.next()
  while (v === 0) v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
