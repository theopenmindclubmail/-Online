import {Download} from 'lucide-react';
import {useRef, useState} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useLanguage} from '../lib/i18n';
import {PrimarySourcesModal} from './PrimarySourcesModal';

interface FooterProps {
  onOpenCopyrightNotice: () => void;
  onNavigateTerms: () => void;
}

export function Footer({
  onOpenCopyrightNotice,
  onNavigateTerms,
}: FooterProps) {
  const {t} = useLanguage();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showSourcesModal, setShowSourcesModal] = useState(false);
  const iosModalRef = useRef<HTMLDivElement>(null);

  useFocusTrap(showIOSGuide, iosModalRef, () => setShowIOSGuide(false));

  return (
    <footer className="mt-16 border-t border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#5C5C50] dark:text-[#B5B2A2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <img
              src="/assets/logo-agora.png"
              alt={t('Ψηφιακή Αγορά', 'Digital Agora')}
              referrerPolicy="no-referrer"
              className="h-5 sm:h-6 w-auto max-w-[210px] sm:max-w-[245px] object-contain dark:invert dark:brightness-95 select-none"
            />
            <p className="text-sm leading-relaxed">
              {t(
                'Ανοιχτό αρχείο αρχαίων ελληνικών φιλοσοφικών κειμένων και διαλογικής μελέτης. Διατίθενται προς λήψη μόνο έργα κοινής χρήσης (Public Domain / Creative Commons), ενώ κάθε AI διάλογος στηρίζεται αποκλειστικά στα σωζόμενα κείμενα και αρχαίες μαρτυρίες.',
                'Open archive of Ancient Greek philosophical texts and dialogical study. Only Public Domain / Creative Commons works are downloadable, while every AI dialogue is strictly grounded in surviving works and testimonies.',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTerms();
              }}
              className="underline underline-offset-4 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors"
            >
              {t('Όροι & Προϋποθέσεις', 'Terms & Conditions')}
            </a>

            <button
              type="button"
              onClick={onOpenCopyrightNotice}
              className="underline underline-offset-4 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
            >
              {t('Πνευματικά Δικαιώματα & Πηγές', 'Copyright & Sources')}
            </button>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 transition-colors text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t('Εγκατάσταση Εφαρμογής', 'Install App')}
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-xs font-medium hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t('Εγκατάσταση σε iOS', 'Install on iOS')}
              </button>
            )}
          </div>
        </div>

        {/* Bottom provenance line */}
        <div className="mt-8 pt-6 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <p className="leading-relaxed">
            <span>
              ΑΙ Chats - Συνομιλίες με αυθεντικά αρχεία της Αρχαίας Ελληνικής Γραμματείας | Πρωτογενείς Πηγές:{' '}
            </span>
            <button
              type="button"
              onClick={() => setShowSourcesModal(true)}
              className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D] underline underline-offset-4 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
            >
              Diels-Kranz, SVF, CAG, OCT &amp; Πάπυροι
            </button>
          </p>
        </div>
      </div>

      <PrimarySourcesModal
        isOpen={showSourcesModal}
        onClose={() => setShowSourcesModal(false)}
      />

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-guide-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            ref={iosModalRef}
            tabIndex={-1}
            className="w-full max-w-sm rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] p-6 text-[#2B2A25] dark:text-[#ECE6D4]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="ios-guide-title" className="font-display text-xl font-bold">
              {t('Εγκατάσταση σε iPhone / iPad', 'Install on iPhone / iPad')}
            </h3>
            <p className="mt-2 text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              {t(
                '1. Πάτησε το κουμπί Κοινή χρήση (Share) στο Safari.',
                '1. Tap the Share button in Safari.',
              )}
              <br />
              {t(
                '2. Επίλεξε Προσθήκη στην Οθόνη Αφετηρίας.',
                '2. Select Add to Home Screen.',
              )}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] text-[#F4EFE2] text-sm font-semibold cursor-pointer"
            >
              {t('Εντάξει', 'Got it')}
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
