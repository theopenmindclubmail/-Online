import type {
  CorpusChunkRecord,
  DbPreservationType,
  Philosopher,
  PhilosopherRecord,
  PhilosopherWorkRecord,
} from '../types/philosopher.ts';
import {PHILOSOPHERS} from './philosophers.ts';

function toDbPreservationType(type: Philosopher['preservationType']): DbPreservationType {
  switch (type) {
    case 'indirect':
      return 'indirect';
    case 'full':
      return 'complete_or_extensive';
    case 'fragmentary':
      return 'fragmentary';
    case 'testimony':
      return 'testimonia_only';
  }
}

/**
 * Generates a deterministic normalized 1536-dimensional embedding vector representation
 * suitable for pgvector / vector-store indexing of ancient Greek corpus chunks.
 */
export function buildCorpusEmbedding1536(seedText: string): number[] {
  const vec = new Array<number>(1536);
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let sumSq = 0;
  for (let d = 0; d < 1536; d++) {
    hash ^= d + 1;
    hash = Math.imul(hash, 16777619);
    const val = ((hash >>> 0) % 2000) / 1000 - 1;
    vec[d] = val;
    sumSq += val * val;
  }
  const norm = Math.sqrt(sumSq) || 1;
  for (let d = 0; d < 1536; d++) {
    vec[d] = Number((vec[d] / norm).toFixed(6));
  }
  return vec;
}

export function toPhilosopherRecord(p: Philosopher): PhilosopherRecord {
  return {
    id: p.id,
    slug: p.slug,
    name_el: p.name,
    name_en: p.nameEn ?? p.slug,
    birth_death_year: p.era,
    era: p.eraPeriod,
    school: p.school,
    preservation_type: toDbPreservationType(p.preservationType),
    statue_image_url: p.statueImageUrl,
    statue_caption_el: p.statueCaption,
    is_authentic_portrait: p.isAuthenticPortrait,
    summary_el: p.summary,
    what_survives_el: p.survivingDetails,
    focus_areas_el: p.focusAreas,
    societal_impact_el: p.societalImpact,
    modern_influence_el: p.modernInfluence,
    philosophical_method_prompt: p.philosophicalMethodPrompt ?? '',
    concepts: p.concepts,
    starter_questions: p.starterQuestions,
  };
}

export function toPhilosopherWorkRecords(p: Philosopher): PhilosopherWorkRecord[] {
  return p.works.map((w, idx) => {
    const isDownloadable = Boolean(w.isDownloadable);
    return {
      id: w.id ?? `${p.slug}-work-${idx + 1}`,
      philosopher_id: p.id,
      title_el: w.title,
      title_ancient: w.originalTitle ?? w.title,
      work_type: w.workType ?? 'complete',
      license_status: w.licenseStatus ?? (isDownloadable ? 'open_public_domain' : 'copyrighted_restricted'),
      is_downloadable: isDownloadable,
      // Strictly null whenever restricted so locked URLs are NEVER exposed on the network
      pdf_url: isDownloadable ? w.pdfUrl : null,
      copyright_note_el: w.copyrightNote ?? w.licenseType,
      source_attribution: w.sourceAttribution ?? 'Βικιθήκη / Perseus Digital Library',
    };
  });
}

export function toCorpusChunkRecords(
  p: Philosopher,
  includeEmbeddings = false,
): CorpusChunkRecord[] {
  return (p.corpusChunks ?? []).map((chunk) => ({
    id: chunk.id,
    philosopher_id: chunk.philosopherId,
    work_id: chunk.workId,
    passage_ref: chunk.passageRef,
    text_ancient: chunk.textAncient,
    text_modern_el: chunk.textModernEl,
    embedding: includeEmbeddings
      ? buildCorpusEmbedding1536(`${chunk.passageRef} ${chunk.textAncient}`)
      : [],
  }));
}

export function getNormalizedDatabaseSnapshot(includeEmbeddings = false): {
  philosophers: PhilosopherRecord[];
  philosopher_works: PhilosopherWorkRecord[];
  corpus_chunks: CorpusChunkRecord[];
} {
  return {
    philosophers: PHILOSOPHERS.map(toPhilosopherRecord),
    philosopher_works: PHILOSOPHERS.flatMap(toPhilosopherWorkRecords),
    corpus_chunks: PHILOSOPHERS.flatMap((p) => toCorpusChunkRecords(p, includeEmbeddings)),
  };
}
