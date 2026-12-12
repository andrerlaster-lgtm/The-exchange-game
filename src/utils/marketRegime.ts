// Shared presentation for the Bull/Bear market marker (top banner, 2D board,
// 3D action center). The marker is the result of the last completed round's
// market resolution (engine/roundMarket.ts) — this module only maps it to
// labels, colors, glyphs and accessible text, so the surfaces never disagree.

import type { GameState } from '../engine/types';
import { SECTORS } from '../data';
import type { SectorId } from '../data/types';
import { moveSize } from './formatMoney';

export type MarketMarkerZone = 'bull' | 'bear' | 'flat' | 'none';

export interface MarketRegimeInfo {
  zone: MarketMarkerZone;
  // Deliberately NOT "BULL RUN"/"BEAR RUN" — those name the board spaces at
  // 16/26, a different mechanic entirely. The marker is how the last round
  // closed, so it reads as an adjective; a "Run" is always the board space.
  label: 'BULLISH' | 'BEARISH' | 'FLAT' | 'MARKET OPEN';
  detail: string;       // what the last round actually did
  color: string;
  glyph: string;        // a non-color signal, so meaning never depends on color alone
  ariaLabel: string;
}

const ZONE_META: Record<MarketMarkerZone, { label: MarketRegimeInfo['label']; color: string; glyph: string }> = {
  bull: { label: 'BULLISH', color: '#3ed598', glyph: '▲' },
  bear: { label: 'BEARISH', color: '#ef4444', glyph: '▼' },
  flat: { label: 'FLAT', color: '#d4a535', glyph: '■' },
  none: { label: 'MARKET OPEN', color: '#d4a535', glyph: '●' },
};

const sectorNames = (sectors: readonly SectorId[]) => sectors.map((sec) => SECTORS[sec].name).join(' & ');

/** A theme round lifts some sectors and presses others, by risk-scaled
    amounts, so it names each side by what actually happened and leaves out a
    single percentage that would be wrong for most companies. */
function themeDetail(rose: readonly SectorId[], fell: readonly SectorId[], theme: string | null): string {
  const parts: string[] = [];
  if (rose.length) parts.push(`${sectorNames(rose)} up`);
  if (fell.length) parts.push(`${sectorNames(fell)} down`);
  return parts.length ? parts.join(' · ') : `${theme ?? 'The theme'} moved no public companies`;
}

/** The single presentation model every surface derives from. */
export function marketRegimeInfo(round: GameState['marketRound']): MarketRegimeInfo {
  const zone: MarketMarkerZone = round ? round.direction : 'none';
  const meta = ZONE_META[zone];
  const detail = !round
    ? 'No round has closed yet'
    : round.rose || round.fell
      ? themeDetail(round.rose ?? [], round.fell ?? [], round.bloc)
      : round.direction === 'flat'
        ? 'The round\'s dice held the market flat'
        : round.sectors.length > 0
          ? `${sectorNames(round.sectors)} ${round.direction === 'bull' ? 'up' : 'down'} ${moveSize(round.bp)}`
          : `${round.bloc ?? 'That bloc'} was already at its limit`;
  return {
    zone,
    label: meta.label,
    detail,
    color: meta.color,
    glyph: meta.glyph,
    ariaLabel: `Market marker: ${meta.label}. Last round: ${detail}.`,
  };
}
