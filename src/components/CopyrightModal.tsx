import {ExternalLink, FileText, Lock, MessageSquare, X} from 'lucide-react';
import {useRef} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {useLanguage} from '../lib/i18n';
import type {Philosopher, WorkType} from '../types/philosopher';

interface CopyrightModalProps {
  philosopher: Philosopher | null;
  isOpen: boolean;
  onClose: () => void;
  onDiscussWorkWithAI: (philosopher: Philosopher, workTitle: string) => void;
}

const WORK_TYPE_LABELS: Record<WorkType, {el: string; en: string}> = {
  complete: {el: 'Ακέραιο Έργο', en: 'Complete Work'},
  fragments: {el: 'Αποσπάσματα', en: 'Fragments'},
  papyrus: {el: 'Πάπυρος / Επιγραφή', en: 'Papyrus / Inscription'},
  commentary: {el: 'Υπόμνημα / Μελέτη', en: 'Commentary'},
  indirect_dialogue: {el: 'Έμμεσος Διάλογος', en: 'Indirect Dialogue'},
};

export function CopyrightModal({
  philosopher,
  isOpen,
  onClose,
  onDiscussWorkWithAI,
}: CopyrightModalProps) {
  const {lang, t} = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(Boolean(isOpen && philosopher), dialogRef, onClose);

  if (!isOpen || !philosopher) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/60 dark:bg-[#1B1B18]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="copyright-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="copyright-modal-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
              >
                {t('Σωζόμενα Έργα & Άδειες', 'Surviving Works & Licenses')} — {philosopher.name}
              </h2>
              <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                {philosopher.preservationLabel} · {philosopher.era} · {philosopher.works.length}{' '}
                {philosopher.works.length === 1
                  ? t('καταγραφή', 'record')
                  : t('καταγραφές', 'records')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Κλείσιμο παραθύρου', 'Close modal')}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Exact Copyright Notice required by spec */}
        <div className="mt-5 p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/80 dark:bg-[#1B1B18]/60 text-sm leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
          <p className="font-display text-base font-bold text-[#8A5A3B] dark:text-[#C59B6D] mb-1">
            {t('Σχετικά με τα Πνευματικά Δικαιώματα', 'About Copyright & Open Licensing')}
          </p>
          <p>
            {t(
              'Στην πλατφόρμα μας διατίθενται άμεσοι σύνδεσμοι προς τις επίσημες διαδικτυακές πηγές (Βικιθήκη, Perseus Digital Library, Internet Archive) για όσα έργα κυκλοφορούν νόμιμα με ελεύθερη άδεια (Public Domain / Creative Commons), ώστε να μπορείτε να τα κατεβάσετε επίσημα από εκεί. Εάν κάποιο συγκεκριμένο έργο ή σύγχρονη μετάφραση προστατεύεται από πνευματικά δικαιώματα, το αρχείο παραμένει κλειδωμένο, ωστόσο το πρωτότυπο παραμένει ενεργό στη βάση του AI διαλόγου.',
              'Official online archive links (Wikisource, Perseus, Internet Archive) are provided for open-licensed works (Public Domain / Creative Commons). Copyright-restricted modern editions remain locked, while the primary text stays active inside the grounded AI dialogue.',
            )}
          </p>
        </div>

        <div className="mt-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#5C5C50] dark:text-[#B5B2A2] tracking-wide">
            {t('Διαθέσιμα Κείμενα & Εκδόσεις', 'Available Texts & Editions')}
          </h3>

          {philosopher.works.map((work, idx) => {
            const isOpen = work.isDownloadable && Boolean(work.pdfUrl);
            const workTypeLabel = work.workType
              ? WORK_TYPE_LABELS[work.workType][lang]
              : t('Έργο', 'Work');

            return (
              <div
                key={work.id ?? `${work.title}-${idx}`}
                className={`p-4 rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-[#9D9D8C]/55 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/65 dark:bg-[#1B1B18]/50'
                    : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/40 bg-[#ECE6D4]/35 dark:bg-[#1B1B18]/30'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2]">
                      <span>{workTypeLabel}</span>
                      <span>·</span>
                      <span>{work.sourceAttribution ?? 'Βικιθήκη / Perseus'}</span>
                    </div>
                    <p className="font-display font-bold text-lg leading-snug text-[#2B2A25] dark:text-[#ECE6D4]">
                      {work.title}
                    </p>
                    {work.originalTitle && (
                      <p className="font-serif-slab text-xs italic text-[#8A5A3B] dark:text-[#C59B6D]">
                        {work.originalTitle}
                      </p>
                    )}
                    <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed pt-0.5">
                      {work.copyrightNote ?? work.licenseType}
                    </p>
                  </div>

                  {isOpen && work.pdfUrl ? (
                    <a
                      href={work.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t(
                        'Άνοιγμα επίσημης διαδικτυακής πηγής για λήψη',
                        'Open official online source for download',
                      )}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] font-semibold text-sm whitespace-nowrap shrink-0 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {t('Επίσημη Πηγή (Λήψη Online)', 'Official Source (Download)')}
                    </a>
                  ) : (
                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#9D9D8C]/60 dark:border-[#6E6E60]/60 bg-[#9D9D8C]/20 dark:bg-[#6E6E60]/20 text-[#5C5C50] dark:text-[#B5B2A2] text-xs font-medium">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {t(
                            'Κλειδωμένο PDF (Πνευματικά Δικαιώματα)',
                            'Locked PDF (Copyright Restricted)',
                          )}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onDiscussWorkWithAI(philosopher, work.title)}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 bg-[#F4EFE2] dark:bg-[#25241F] hover:bg-[#8A5A3B] hover:text-[#F4EFE2] dark:hover:bg-[#C59B6D] dark:hover:text-[#1B1B18] text-[#8A5A3B] dark:text-[#C59B6D] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        {t('Συζήτησε αυτό το έργο με το AI', 'Discuss this work with AI')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
