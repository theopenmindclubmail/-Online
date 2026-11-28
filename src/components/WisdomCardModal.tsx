import {Download, Image as ImageIcon, Share2, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {useLanguage} from '../lib/i18n';
import type {Philosopher} from '../types/philosopher';

export interface WisdomCardPayload {
  philosopher: Philosopher;
  quoteText: string;
  citation: string;
}

interface WisdomCardModalProps {
  payload: WisdomCardPayload | null;
  onClose: () => void;
}

type CardFormat = 'post' | 'story';
type CardTheme = 'parchment' | 'slate';

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '')}...`;
  }

  return lines;
}

function drawSymbolicBust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  accent: string,
  border: string,
  surface: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.clip();

  // Pediment
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.52, cy - radius * 0.34);
  ctx.lineTo(cx, cy - radius * 0.62);
  ctx.lineTo(cx + radius * 0.52, cy - radius * 0.34);
  ctx.closePath();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Bust head
  ctx.beginPath();
  ctx.arc(cx, cy - radius * 0.04, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = `${accent}33`;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Shoulders
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.38, cy + radius * 0.54);
  ctx.bezierCurveTo(
    cx - radius * 0.38,
    cy + radius * 0.24,
    cx - radius * 0.2,
    cy + radius * 0.18,
    cx,
    cy + radius * 0.18,
  );
  ctx.bezierCurveTo(
    cx + radius * 0.2,
    cy + radius * 0.18,
    cx + radius * 0.38,
    cy + radius * 0.24,
    cx + radius * 0.38,
    cy + radius * 0.54,
  );
  ctx.fillStyle = `${border}44`;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

export function WisdomCardModal({payload, onClose}: WisdomCardModalProps) {
  const {t} = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [format, setFormat] = useState<CardFormat>('post');
  const [cardTheme, setCardTheme] = useState<CardTheme>('parchment');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useFocusTrap(Boolean(payload), dialogRef, onClose);

  useEffect(() => {
    if (!payload) return;
    let cancelled = false;

    const renderCard = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed even if font readiness rejects
      }
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 1080;
      const height = format === 'story' ? 1920 : 1350;
      canvas.width = width;
      canvas.height = height;

      const isSlate = cardTheme === 'slate';
      const bg = isSlate ? '#1B1B18' : '#ECE6D4';
      const panel = isSlate ? '#25241F' : '#F4EFE2';
      const ink = isSlate ? '#ECE6D4' : '#2B2A25';
      const muted = isSlate ? '#B5B2A2' : '#5C5C50';
      const accent = isSlate ? '#C59B6D' : '#8A5A3B';
      const border = isSlate ? '#6E6E60' : '#9D9D8C';

      // Background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Inner museum sheet
      const margin = 56;
      ctx.fillStyle = panel;
      ctx.fillRect(margin, margin, width - margin * 2, height - margin * 2);

      // Double museum border
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(
        margin + 18,
        margin + 18,
        width - (margin + 18) * 2,
        height - (margin + 18) * 2,
      );

      // Top brand eyebrow
      ctx.fillStyle = accent;
      ctx.font = '700 26px "Roboto Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ΨΗΦΙΑΚΗ ΑΓΟΡΑ · ΚΑΡΤΑ ΣΟΦΙΑΣ', width / 2, margin + 88);

      // Portrait / Bust center
      const bustY = format === 'story' ? 360 : 295;
      const bustRadius = 96;

      let portraitImg: HTMLImageElement | null = null;
      if (payload.philosopher.statueImageUrl) {
        try {
          portraitImg = await new Promise<HTMLImageElement | null>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = payload.philosopher.statueImageUrl;
          });
        } catch {
          portraitImg = null;
        }
      }

      if (cancelled) return;

      if (portraitImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(width / 2, bustY, bustRadius, 0, Math.PI * 2);
        ctx.clip();
        const scale = Math.max(
          (bustRadius * 2) / portraitImg.width,
          (bustRadius * 2) / portraitImg.height,
        );
        const drawW = portraitImg.width * scale;
        const drawH = portraitImg.height * scale;
        ctx.drawImage(
          portraitImg,
          width / 2 - drawW / 2,
          bustY - drawH / 2,
          drawW,
          drawH,
        );
        ctx.restore();

        ctx.beginPath();
        ctx.arc(width / 2, bustY, bustRadius, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = accent;
        ctx.stroke();
      } else {
        drawSymbolicBust(ctx, width / 2, bustY, bustRadius, accent, border, bg);
      }

      // Philosopher Name (Roboto Condensed uppercase)
      const nameY = bustY + bustRadius + 64;
      ctx.fillStyle = ink;
      ctx.font = '800 54px "Roboto Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        payload.philosopher.name.toLocaleUpperCase('el-GR'),
        width / 2,
        nameY,
      );

      // School & Era subtitle
      ctx.fillStyle = accent;
      ctx.font = '600 27px "Roboto Slab", serif';
      ctx.fillText(
        `${payload.philosopher.school} · ${payload.philosopher.era}`,
        width / 2,
        nameY + 46,
      );

      // Divider line
      ctx.beginPath();
      ctx.moveTo(width / 2 - 120, nameY + 80);
      ctx.lineTo(width / 2 + 120, nameY + 80);
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Quote / AI Excerpt (Roboto Slab italic)
      const maxTextWidth = width - 220;
      const maxLines = format === 'story' ? 14 : 9;
      ctx.fillStyle = ink;
      ctx.font = 'italic 500 36px "Roboto Slab", serif';
      const cleanQuote = payload.quoteText.trim().startsWith('«')
        ? payload.quoteText.trim()
        : `«${payload.quoteText.trim()}»`;
      const lines = wrapCanvasLines(ctx, cleanQuote, maxTextWidth, maxLines);

      const lineHeight = 54;
      const blockHeight = lines.length * lineHeight;
      const availableTop = nameY + 135;
      const availableBottom = height - margin - 175;
      const startY =
        availableTop + Math.max(0, (availableBottom - availableTop - blockHeight) / 2);

      lines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, startY + idx * lineHeight);
      });

      // Citation
      ctx.fillStyle = muted;
      ctx.font = '600 25px "Manrope", sans-serif';
      ctx.fillText(
        payload.citation.slice(0, 74),
        width / 2,
        height - margin - 115,
      );

      // App link watermark at bottom
      ctx.fillStyle = accent;
      ctx.font = '700 22px "Roboto Condensed", sans-serif';
      const shareDomain = `${window.location.host}/philosopher/${payload.philosopher.slug}`;
      ctx.fillText(shareDomain, width / 2, height - margin - 56);

      try {
        setPreviewUrl(canvas.toDataURL('image/png'));
      } catch {
        setPreviewUrl('');
      }
    };

    void renderCard();
    return () => {
      cancelled = true;
    };
  }, [payload, format, cardTheme]);

  if (!payload) return null;

  const filename = `${payload.philosopher.slug}-karta-sofias-${format}.png`;

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (blob && navigator.share) {
        const file = new File([blob], filename, {type: 'image/png'});
        if (!navigator.canShare || navigator.canShare({files: [file]})) {
          await navigator.share({
            title: `${payload.philosopher.name} — Ψηφιακή Αγορά`,
            text: `«${payload.quoteText.slice(0, 140)}» — ${payload.citation}`,
            files: [file],
          });
          setShareFeedback(t('Κοινοποιήθηκε επιτυχώς!', 'Shared successfully!'));
          return;
        }
      }
      await navigator.clipboard.writeText(
        `«${payload.quoteText}»\n— ${payload.philosopher.name} (${payload.citation})\n${window.location.origin}/philosopher/${payload.philosopher.slug}`,
      );
      setShareFeedback(
        t(
          'Αντιγράφηκε το απόσπασμα και ο σύνδεσμος — κατέβασε και την εικόνα PNG!',
          'Quote and link copied — download the PNG image below!',
        ),
      );
    } catch {
      setShareFeedback(
        t('Χρησιμοποίησε το κουμπί αποθήκευσης PNG.', 'Use the Save PNG button below.'),
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wisdom-card-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-xl p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 id="wisdom-card-title" className="font-display text-xl font-bold">
                {t('Κάρτα Σοφίας για Διαμοιρασμό', 'Wisdom Share Card Generator')}
              </h2>
              <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                {t(
                  'Έτοιμη εικόνα υψηλής ανάλυσης για Instagram Story, LinkedIn ή αποθήκευση',
                  'High-resolution museum card ready for Instagram Story, LinkedIn, or saving',
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Κλείσιμο κάρτας σοφίας', 'Close wisdom card')}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format & Surface Options */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFormat('post')}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold cursor-pointer ${
                format === 'post'
                  ? 'border-[#8A5A3B] bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                  : 'border-[#9D9D8C]/55 text-[#5C5C50] dark:text-[#B5B2A2]'
              }`}
            >
              {t('Κάρτα 4:5 (LinkedIn / Feed)', '4:5 Card (LinkedIn / Feed)')}
            </button>
            <button
              type="button"
              onClick={() => setFormat('story')}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold cursor-pointer ${
                format === 'story'
                  ? 'border-[#8A5A3B] bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                  : 'border-[#9D9D8C]/55 text-[#5C5C50] dark:text-[#B5B2A2]'
              }`}
            >
              {t('Κάθετο 9:16 (Story)', '9:16 Vertical (Story)')}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCardTheme('parchment')}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold cursor-pointer ${
                cardTheme === 'parchment'
                  ? 'border-[#8A5A3B] bg-[#ECE6D4] text-[#2B2A25]'
                  : 'border-[#9D9D8C]/55 text-[#5C5C50] dark:text-[#B5B2A2]'
              }`}
            >
              {t('Περγαμηνή', 'Parchment')}
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('slate')}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold cursor-pointer ${
                cardTheme === 'slate'
                  ? 'border-[#C59B6D] bg-[#1B1B18] text-[#ECE6D4]'
                  : 'border-[#9D9D8C]/55 text-[#5C5C50] dark:text-[#B5B2A2]'
              }`}
            >
              {t('Σχιστόλιθος', 'Dark Slate')}
            </button>
          </div>
        </div>

        {/* Hidden Canvas + Rendered Preview */}
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex justify-center bg-[#ECE6D4] dark:bg-[#1B1B18] rounded-xl p-3 border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`${payload.philosopher.name} — ${t('Κάρτα Σοφίας', 'Wisdom Card')}`}
              className="max-h-[420px] w-auto rounded-lg border border-[#9D9D8C]/40 shadow-sm"
            />
          ) : (
            <div className="py-16 text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
              {t('Δημιουργία κάρτας...', 'Rendering wisdom card...')}
            </div>
          )}
        </div>

        {shareFeedback && (
          <p className="text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
            {shareFeedback}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45">
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] text-[#8A5A3B] dark:text-[#C59B6D] text-sm font-semibold cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            {t('Κοινοποίηση', 'Share')}
          </button>

          {previewUrl && (
            <a
              href={previewUrl}
              download={filename}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              {t('Αποθήκευση Εικόνας (PNG)', 'Save Image (PNG)')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
