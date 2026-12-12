// Playtest fixes (2026-12-12):
//  1. The round banner named every theme sector as "up" (e.g. "Healthcare &
//     Consumer & Real Estate & Technology & Comms/Media up 5%") even though the
//     theme's headwind sectors had fallen.
//  2. Buy cards showed raw floats like "FED HEADWIND -6.781609195402298".

import { describe, expect, it } from 'vitest';
import { SECTORS } from '../data';
import { resolveRoundEndMarket } from '../engine/roundMarket';
import { fedSignalForStock, recordMarketSignal } from '../engine';
import type { GameState } from '../engine';
import { marketRegimeInfo } from '../utils/marketRegime';
import { compactPct } from '../components/game/FedSignalBadge';
import { patch, started } from './helpers';

function defensiveRotation(): GameState {
  return patch(started(2), (d) => {
    d.lap = 3; // odd: no Bank Rate nudge
    d.marketTheme = { id: 'defensive-rotation', name: 'Defensive Rotation', tailwinds: ['health', 'consumer', 'realestate'], headwinds: ['tech', 'comm'], lap: d.lap };
    for (const code of Object.keys(d.supply)) d.supply[code] = 10; // all public
  });
}

describe('round banner after a Market Theme', () => {
  it('names tailwinds as up and headwinds as down', () => {
    const s = patch(defensiveRotation(), (d) => { resolveRoundEndMarket(d); });
    expect(s.marketRound?.rose).toEqual(expect.arrayContaining(['health', 'consumer', 'realestate']));
    expect(s.marketRound?.fell).toEqual(expect.arrayContaining(['tech', 'comm']));
    const { detail } = marketRegimeInfo(s.marketRound);
    const [upPart, downPart] = detail.split(' · ');
    expect(upPart).toMatch(/ up$/);
    expect(downPart).toMatch(/ down$/);
    expect(upPart).not.toContain(SECTORS.tech.name);
    expect(downPart).toContain(SECTORS.tech.name);
    expect(downPart).toContain(SECTORS.comm.name);
    expect(downPart).not.toContain(SECTORS.health.name);
  });

  it('only names sectors whose companies actually moved', () => {
    const s = patch(defensiveRotation(), (d) => {
      for (const code of Object.keys(d.supply)) d.supply[code] = 11; // nothing public
      resolveRoundEndMarket(d);
    });
    expect(s.marketRound?.rose).toEqual([]);
    expect(s.marketRound?.fell).toEqual([]);
    expect(marketRegimeInfo(s.marketRound).detail).toBe('Defensive Rotation moved no public companies');
  });

  it('a banner label always agrees with the round\'s net direction', () => {
    const s = patch(defensiveRotation(), (d) => { resolveRoundEndMarket(d); });
    const info = marketRegimeInfo(s.marketRound);
    expect(info.label).toBe(s.marketRound!.direction === 'bull' ? 'BULLISH' : s.marketRound!.direction === 'bear' ? 'BEARISH' : 'FLAT');
  });
});

describe('Fed signal formatting on buy cards', () => {
  it('rounds the net move to a one-decimal percent', () => {
    const s = patch(started(2), (d) => {
      recordMarketSignal(d, { kind: 'fed', title: 'Rate Hike', summary: '', impacts: [{ code: 'RENT', pct: -6.781609195402298 }] });
      recordMarketSignal(d, { kind: 'fed', title: 'Cut', summary: '', impacts: [{ code: 'FTRB', pct: 0.1322751322751321 }] });
    });
    const rent = fedSignalForStock(s, 'RENT');
    expect(rent.label).toBe('Fed Headwind -6.8%');
    expect(rent.net).toBe(-6.8);
    expect(fedSignalForStock(s, 'FTRB').label).toBe('Fed Tailwind +0.1%');
  });

  it('never shows long decimals for a summed net', () => {
    const s = patch(started(2), (d) => {
      recordMarketSignal(d, { kind: 'fed', title: 'A', summary: '', impacts: [{ code: 'CCAI', pct: -9.0909090909 }] });
      recordMarketSignal(d, { kind: 'fed', title: 'B', summary: '', impacts: [{ code: 'CCAI', pct: -6.7226890756 }] });
    });
    expect(fedSignalForStock(s, 'CCAI').label).toBe('Fed Headwind -15.8%');
  });

  it('keeps a mixed signal readable', () => {
    const s = patch(started(2), (d) => {
      recordMarketSignal(d, { kind: 'fed', title: 'Up', summary: '', impacts: [{ code: 'APEX', pct: 4.3478260869 }] });
      recordMarketSignal(d, { kind: 'fed', title: 'Down', summary: '', impacts: [{ code: 'APEX', pct: -4.1666666666 }] });
    });
    expect(fedSignalForStock(s, 'APEX').label).toBe('Fed Mixed +0.2%');
  });

  it('compact board badge uses whole percents from 1% up', () => {
    expect(compactPct(-6.8)).toBe('7%');
    expect(compactPct(0.4)).toBe('0.4%');
    expect(compactPct(0)).toBe('');
  });
});
