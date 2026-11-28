import type {Philosopher} from '../src/types/philosopher.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPhilosopherJsonLd(
  philosopher: Philosopher,
  canonicalUrl: string,
  imageUrl: string,
): string {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: philosopher.name,
        alternateName: philosopher.nameEn ?? philosopher.name,
        description: philosopher.summary,
        image: imageUrl,
        url: canonicalUrl,
        affiliation: {
          '@type': 'Organization',
          name: philosopher.school,
        },
        knowsAbout: philosopher.concepts,
      },
      {
        '@type': 'ScholarlyArticle',
        headline: `${philosopher.name} — ${philosopher.school} (${philosopher.era})`,
        description: philosopher.summary,
        about: {
          '@type': 'Person',
          name: philosopher.name,
        },
        citation: philosopher.keyQuoteSource,
        inLanguage: 'el',
        url: canonicalUrl,
        isPartOf: {
          '@type': 'WebApplication',
          name: 'Ψηφιακή Αγορά',
        },
      },
    ],
  };

  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

export function injectPhilosopherSeoIntoHtml(
  html: string,
  philosopher: Philosopher,
  originUrl: string,
): string {
  const canonicalUrl = `${originUrl}/philosopher/${encodeURIComponent(philosopher.slug)}`;
  const rawImg = philosopher.isAuthenticPortrait && philosopher.statueImageUrl
    ? philosopher.statueImageUrl
    : '/pwa-512x512.png';
  const imageUrl = rawImg.startsWith('http') ? rawImg : `${originUrl}${rawImg}`;

  const title = `${philosopher.name} (${philosopher.school}) — Ψηφιακή Αγορά`;
  const description = `${philosopher.summary} «${philosopher.keyQuote}» — ${philosopher.keyQuoteSource}`.slice(
    0,
    180,
  );

  const jsonLd = buildPhilosopherJsonLd(philosopher, canonicalUrl, imageUrl);

  let out = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(title)}</title>`,
  );

  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="profile" />`,
  );

  const extraHeadTags = [
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<script id="agora-jsonld" type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');

  return out.replace('</head>', `    ${extraHeadTags}\n  </head>`);
}
