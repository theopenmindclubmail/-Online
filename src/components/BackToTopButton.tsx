import {ArrowUp} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '../lib/i18n';

export function BackToTopButton() {
  const {t} = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 260);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
      aria-label={t('Επιστροφή στην κορυφή της σελίδας', 'Back to top of page')}
      title={t('Επιστροφή στην κορυφή', 'Back to top')}
      className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-xl border border-[#9D9D8C]/70 dark:border-[#6E6E60] bg-[#F4EFE2]/95 dark:bg-[#25241F]/95 text-[#8A5A3B] dark:text-[#C59B6D] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] shadow-md backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
