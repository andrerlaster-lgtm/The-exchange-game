import type { SectorId } from './types';

/** A one-round investment environment. Its outlook is public while players
 * trade; it resolves at the end of that round. */
export interface MarketThemeDef {
  id: string;
  name: string;
  tailwinds: SectorId[];
  headwinds: SectorId[];
}

/**
 * Balanced 2026-12-19. Every theme names exactly two tailwinds and two
 * headwinds, and across the eight themes every sector is a tailwind exactly
 * twice and a headwind exactly twice. So no sector drifts by design: a theme
 * still rewards reading the round, but holding one sector all game no longer
 * pays off on its own.
 *
 * The previous six themes were lopsided — Finance, Industrials and Healthcare
 * were never a headwind, Consumer was one four times, and half the themes
 * lifted three sectors against two. In 40 simulated 25-round games 70% of
 * rounds closed up, the Bank Rate crept from 3% to ~4.5% through the
 * every-other-round nudge, and Finance ended ~2x its opening price while Real
 * Estate ended ~0.7x. src/tests/marketThemes.test.ts guards the balance.
 */
export const MARKET_THEMES: readonly MarketThemeDef[] = [
  { id: 'growth-rotation', name: 'Growth Rotation', tailwinds: ['tech', 'finance'], headwinds: ['consumer', 'realestate'] },
  { id: 'defensive-rotation', name: 'Defensive Rotation', tailwinds: ['health', 'consumer'], headwinds: ['tech', 'comm'] },
  { id: 'energy-shock', name: 'Energy Shock', tailwinds: ['energy', 'industrials'], headwinds: ['consumer', 'comm'] },
  { id: 'infrastructure-boom', name: 'Infrastructure Boom', tailwinds: ['industrials', 'realestate'], headwinds: ['finance', 'health'] },
  { id: 'credit-tightening', name: 'Credit Tightening', tailwinds: ['finance', 'consumer'], headwinds: ['tech', 'realestate'] },
  { id: 'healthcare-breakthrough', name: 'Healthcare Breakthrough', tailwinds: ['health', 'tech'], headwinds: ['energy', 'finance'] },
  { id: 'stay-at-home', name: 'Stay-at-Home Economy', tailwinds: ['comm', 'realestate'], headwinds: ['energy', 'industrials'] },
  { id: 'global-reopening', name: 'Global Reopening', tailwinds: ['energy', 'comm'], headwinds: ['health', 'industrials'] },
];
