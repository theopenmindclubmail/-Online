export type PreservationType = 'indirect' | 'full' | 'fragmentary' | 'testimony';

export type DbPreservationType =
  | 'indirect'
  | 'complete_or_extensive'
  | 'fragmentary'
  | 'testimonia_only';

export type EraPeriod =
  | 'presocratic'
  | 'classical'
  | 'hellenistic'
  | 'roman'
  | 'late_antiquity';

export type WorkType =
  | 'complete'
  | 'fragments'
  | 'papyrus'
  | 'commentary'
  | 'indirect_dialogue';

export type LicenseStatus =
  | 'open_public_domain'
  | 'creative_commons'
  | 'copyrighted_restricted';

export interface PhilosopherWork {
  id?: string;
  title: string;
  originalTitle?: string;
  pdfUrl: string | null;
  licenseType: string;
  licenseStatus?: LicenseStatus;
  workType?: WorkType;
  isDownloadable: boolean;
  copyrightNote?: string;
  sourceAttribution?: string;
  note?: string;
}

export interface CorpusChunk {
  id: string;
  philosopherId: number;
  workId: string;
  passageRef: string;
  textAncient: string;
  textModernEl: string;
  embeddingDimensions: number;
}

export interface Philosopher {
  id: number;
  slug: string;
  name: string;
  nameEn?: string;
  era: string;
  eraPeriod: EraPeriod;
  school: string;
  preservationType: PreservationType;
  preservationLabel: string;
  statueImageUrl: string;
  statueCaption: string;
  isAuthenticPortrait: boolean;
  works: PhilosopherWork[];
  summary: string;
  survivingDetails: string;
  focusAreas: string;
  societalImpact: string;
  modernInfluence: string;
  philosophicalMethodPrompt?: string;
  concepts: string[];
  starterQuestions: string[];
  relatedSlugs: string[];
  ragCollectionId: string;
  authenticCorpusNotes: string;
  keyQuote: string;
  keyQuoteSource: string;
  corpusChunks?: CorpusChunk[];
}

/**
 * Canonical Master Prompt #2 Database Records (PostgreSQL / Firestore compatible)
 */
export interface PhilosopherRecord {
  id: number;
  slug: string;
  name_el: string;
  name_en: string;
  birth_death_year: string;
  era: EraPeriod;
  school: string;
  preservation_type: DbPreservationType;
  statue_image_url: string;
  statue_caption_el: string;
  is_authentic_portrait: boolean;
  summary_el: string;
  what_survives_el: string;
  focus_areas_el: string;
  societal_impact_el: string;
  modern_influence_el: string;
  philosophical_method_prompt: string;
  concepts: string[];
  starter_questions: string[];
}

export interface PhilosopherWorkRecord {
  id: string;
  philosopher_id: number;
  title_el: string;
  title_ancient: string;
  work_type: WorkType;
  license_status: LicenseStatus;
  is_downloadable: boolean;
  pdf_url: string | null;
  copyright_note_el: string;
  source_attribution: string;
}

export interface CorpusChunkRecord {
  id: string;
  philosopher_id: number;
  work_id: string;
  passage_ref: string;
  text_ancient: string;
  text_modern_el: string;
  embedding: number[];
}

export type TraditionKey = 'egypt' | 'dzogchen';

export interface TraditionComparison {
  tradition: TraditionKey;
  title: string;
  summary: string;
  keyParallel: string;
  keyDifference: string;
  sourceRef: string;
}

export interface ChatSourcePassage {
  id: string;
  passageRef: string;
  textAncient: string;
  textModernEl: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  questionText?: string;
  citation?: string;
  sources?: ChatSourcePassage[];
  comparisons?: Partial<Record<TraditionKey, TraditionComparison>>;
  timestamp: number;
}
