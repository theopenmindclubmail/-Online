import type {Philosopher} from '../types/philosopher.ts';
import {enrichPhilosopher} from './philosopherEnrichment.ts';
import {PHILOSOPHERS_PART_1} from './philosophersPart1.ts';
import {PHILOSOPHERS_PART_2} from './philosophersPart2.ts';

export const PHILOSOPHERS: Philosopher[] = [
  ...PHILOSOPHERS_PART_1,
  ...PHILOSOPHERS_PART_2,
].map(enrichPhilosopher);

export function getPhilosopherBySlug(slug: string): Philosopher | undefined {
  return PHILOSOPHERS.find((p) => p.slug === slug);
}

export function getPhilosopherOfTheDay(): Philosopher {
  const featuredSlugs = [
    'sokratis',
    'epiktitos',
    'platon',
    'aristotelis',
    'irakleitos',
    'epikouros',
    'markos-avrilios',
    'ypatia',
  ];
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % featuredSlugs.length;
  return getPhilosopherBySlug(featuredSlugs[dayIndex]) ?? PHILOSOPHERS[0];
}

export function getAllConcepts(): string[] {
  const counts = new Map<string, number>();
  for (const p of PHILOSOPHERS) {
    for (const c of p.concepts) {
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c);
}
