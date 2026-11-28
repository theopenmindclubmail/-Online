import fs from 'node:fs';
import zlib from 'node:zlib';

interface TtfMetrics {
  fontBuffer: Buffer;
  unitsPerEm: number;
  ascender: number;
  descender: number;
  bbox: [number, number, number, number];
  numHMetrics: number;
  glyphWidths: number[];
  cmap: Map<number, number>;
}

let cachedMetrics: TtfMetrics | null = null;

function loadDejaVuMetrics(): TtfMetrics | null {
  if (cachedMetrics) return cachedMetrics;
  const fontPaths = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
  ];
  const fontPath = fontPaths.find((p) => fs.existsSync(p));
  if (!fontPath) return null;

  const buf = fs.readFileSync(fontPath);
  const numTables = buf.readUInt16BE(4);
  const tables = new Map<string, {offset: number; length: number}>();
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = buf.toString('ascii', rec, rec + 4);
    const offset = buf.readUInt32BE(rec + 8);
    const length = buf.readUInt32BE(rec + 12);
    tables.set(tag, {offset, length});
  }

  const head = tables.get('head');
  const hhea = tables.get('hhea');
  const maxp = tables.get('maxp');
  const hmtx = tables.get('hmtx');
  const cmapTbl = tables.get('cmap');
  if (!head || !hhea || !maxp || !hmtx || !cmapTbl) return null;

  const unitsPerEm = buf.readUInt16BE(head.offset + 18);
  const xMin = buf.readInt16BE(head.offset + 36);
  const yMin = buf.readInt16BE(head.offset + 38);
  const xMax = buf.readInt16BE(head.offset + 40);
  const yMax = buf.readInt16BE(head.offset + 42);
  const ascender = buf.readInt16BE(hhea.offset + 4);
  const descender = buf.readInt16BE(hhea.offset + 6);
  const numHMetrics = buf.readUInt16BE(hhea.offset + 34);
  const numGlyphs = buf.readUInt16BE(maxp.offset + 4);

  const glyphWidths: number[] = new Array(numGlyphs).fill(600);
  let lastWidth = 600;
  for (let g = 0; g < numGlyphs; g++) {
    if (g < numHMetrics) {
      lastWidth = Math.round((buf.readUInt16BE(hmtx.offset + g * 4) * 1000) / unitsPerEm);
    }
    glyphWidths[g] = lastWidth;
  }

  const cmap = new Map<number, number>();
  const numSubtables = buf.readUInt16BE(cmapTbl.offset + 2);
  let format4Offset = -1;
  for (let i = 0; i < numSubtables; i++) {
    const subOff = cmapTbl.offset + 4 + i * 8;
    const platformId = buf.readUInt16BE(subOff);
    const encodingId = buf.readUInt16BE(subOff + 2);
    const relOff = buf.readUInt32BE(subOff + 4);
    const absOff = cmapTbl.offset + relOff;
    const fmt = buf.readUInt16BE(absOff);
    if (fmt === 4 && ((platformId === 3 && encodingId === 1) || platformId === 0)) {
      format4Offset = absOff;
      break;
    }
  }

  if (format4Offset !== -1) {
    const segCountX2 = buf.readUInt16BE(format4Offset + 6);
    const segCount = segCountX2 / 2;
    const endCodesOff = format4Offset + 14;
    const startCodesOff = endCodesOff + segCountX2 + 2;
    const idDeltaOff = startCodesOff + segCountX2;
    const idRangeOffsetOff = idDeltaOff + segCountX2;

    for (let s = 0; s < segCount; s++) {
      const endCode = buf.readUInt16BE(endCodesOff + s * 2);
      const startCode = buf.readUInt16BE(startCodesOff + s * 2);
      const idDelta = buf.readInt16BE(idDeltaOff + s * 2);
      const idRangeOffset = buf.readUInt16BE(idRangeOffsetOff + s * 2);
      if (startCode === 0xffff) break;
      for (let cp = startCode; cp <= endCode; cp++) {
        let gid = 0;
        if (idRangeOffset === 0) {
          gid = (cp + idDelta) & 0xffff;
        } else {
          const ptr = idRangeOffsetOff + s * 2 + idRangeOffset + (cp - startCode) * 2;
          const val = buf.readUInt16BE(ptr);
          if (val !== 0) {
            gid = (val + idDelta) & 0xffff;
          }
        }
        if (gid !== 0) {
          cmap.set(cp, gid);
        }
      }
    }
  }

  cachedMetrics = {
    fontBuffer: buf,
    unitsPerEm,
    ascender,
    descender,
    bbox: [
      Math.round((xMin * 1000) / unitsPerEm),
      Math.round((yMin * 1000) / unitsPerEm),
      Math.round((xMax * 1000) / unitsPerEm),
      Math.round((yMax * 1000) / unitsPerEm),
    ],
    numHMetrics,
    glyphWidths,
    cmap,
  };
  return cachedMetrics;
}

function wrapText(text: string, maxChars: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = '';
    for (const w of words) {
      if (!w) continue;
      if ((current + ' ' + w).trim().length > maxChars) {
        if (current) lines.push(current.trim());
        current = w;
      } else {
        current = current ? `${current} ${w}` : w;
      }
    }
    if (current) lines.push(current.trim());
    lines.push('');
  }
  return lines;
}

export interface ArchivalPdfInput {
  workTitle: string;
  originalTitle?: string;
  philosopherName: string;
  era: string;
  school: string;
  preservationLabel: string;
  licenseType: string;
  keyQuote: string;
  keyQuoteSource: string;
  survivingDetails: string;
  focusAreas: string;
  authenticCorpusNotes: string;
}

export function buildArchivalPdf(input: ArchivalPdfInput): Buffer {
  const metrics = loadDejaVuMetrics();
  if (!metrics) {
    // Minimal ASCII PDF fallback if system TTF missing
    const safeText = `${input.workTitle} - ${input.philosopherName}`.replace(/[^\x20-\x7E]/g, '?');
    const stream = `BT /F1 14 Tf 50 750 Td (${safeText}) Tj ET`;
    return Buffer.from(
      `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\nxref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`,
      'utf8',
    );
  }

  const usedGlyphs = new Map<number, number>(); // gid -> unicode
  const encodeUnicodeHex = (str: string): string => {
    let hex = '<';
    for (const ch of str) {
      const cp = ch.codePointAt(0) ?? 32;
      const gid = metrics.cmap.get(cp) ?? metrics.cmap.get(32) ?? 0;
      usedGlyphs.set(gid, cp);
      hex += gid.toString(16).padStart(4, '0');
    }
    return hex + '>';
  };

  interface LineEntry {
    text: string;
    size: number;
    color: [number, number, number];
    leading: number;
  }

  const entries: LineEntry[] = [];
  const pushLines = (text: string, size: number, maxChars: number, color: [number, number, number], leading: number) => {
    for (const l of wrapText(text, maxChars)) {
      entries.push({text: l, size, color, leading});
    }
  };

  const ink: [number, number, number] = [0.17, 0.16, 0.15];
  const muted: [number, number, number] = [0.36, 0.36, 0.31];
  const bronze: [number, number, number] = [0.54, 0.35, 0.23];

  pushLines('ΨΗΦΙΑΚΗ ΑΓΟΡΑ — ΑΡΧΑΙΟ ΕΛΛΗΝΙΚΟ ΑΡΧΕΙΟ', 10, 74, bronze, 16);
  pushLines(input.workTitle, 18, 44, ink, 24);
  if (input.originalTitle) {
    pushLines(`Πρωτότυπος Τίτλος: ${input.originalTitle}`, 11, 70, muted, 16);
  }
  pushLines(`${input.philosopherName} (${input.era})`, 13, 58, bronze, 19);
  pushLines(`${input.school} · ${input.preservationLabel}`, 10, 74, muted, 15);
  pushLines(`Άδεια Διάθεσης: ${input.licenseType}`, 10, 74, muted, 18);

  pushLines('«' + input.keyQuote + '»', 12, 62, ink, 17);
  pushLines(`— ${input.keyQuoteSource}`, 10, 74, muted, 20);

  pushLines('Τι διασώζεται', 13, 60, bronze, 18);
  pushLines(input.survivingDetails, 10.5, 76, ink, 15);

  pushLines('Κύριοι Άξονες Σκέψης', 13, 60, bronze, 18);
  pushLines(input.focusAreas, 10.5, 76, ink, 15);

  pushLines('Αυθεντικές Πηγές & Corpus Αναφοράς', 13, 60, bronze, 18);
  pushLines(input.authenticCorpusNotes, 10, 78, ink, 15);

  return assembleDejaVuPdf(entries, metrics);
}

export interface ChatReplyPdfInput {
  philosopherName: string;
  era: string;
  school: string;
  question?: string;
  answer: string;
  citation?: string;
  comparisons?: Array<{
    traditionLabel: string;
    title: string;
    summary: string;
    keyParallel: string;
    keyDifference: string;
    sourceRef: string;
  }>;
}

function cleanMarkdownForPdf(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .trim();
}

export function buildChatReplyPdf(input: ChatReplyPdfInput): Buffer {
  const metrics = loadDejaVuMetrics();
  if (!metrics) {
    const safeText = `Digital Agora - ${input.philosopherName}`.replace(/[^\x20-\x7E]/g, '?');
    const stream = `BT /F1 14 Tf 50 750 Td (${safeText}) Tj ET`;
    return Buffer.from(
      `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\nxref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`,
      'utf8',
    );
  }

  const ink: [number, number, number] = [0.17, 0.16, 0.15];
  const muted: [number, number, number] = [0.36, 0.36, 0.31];
  const bronze: [number, number, number] = [0.54, 0.35, 0.23];

  const entries: PdfLineEntry[] = [];
  const pushLines = (
    text: string,
    size: number,
    maxChars: number,
    color: [number, number, number],
    leading: number,
  ) => {
    for (const l of wrapText(text, maxChars)) {
      entries.push({text: l, size, color, leading});
    }
  };

  pushLines('ΨΗΦΙΑΚΗ ΑΓΟΡΑ — ΑΠΟΣΠΑΣΜΑ ΔΙΑΛΟΓΟΥ (ΕΚΔΟΣΗ ΜΕΛΩΝ)', 10, 72, bronze, 16);
  pushLines(input.philosopherName, 18, 44, ink, 24);
  pushLines(`${input.era} · ${input.school}`, 10.5, 72, muted, 18);

  if (input.question && input.question.trim()) {
    pushLines('Ερώτημα Συνομιλητή', 12, 60, bronze, 17);
    pushLines(`«${cleanMarkdownForPdf(input.question)}»`, 11, 72, ink, 16);
  }

  pushLines('Φιλοσοφική Απάντηση', 12.5, 60, bronze, 18);
  pushLines(cleanMarkdownForPdf(input.answer), 10.5, 76, ink, 15.5);

  if (input.citation && input.citation.trim()) {
    pushLines(cleanMarkdownForPdf(input.citation), 10, 76, muted, 18);
  }

  if (input.comparisons && input.comparisons.length > 0) {
    for (const comp of input.comparisons) {
      pushLines(`Συγκριτική Προοπτική · ${comp.traditionLabel}`, 12.5, 60, bronze, 18);
      pushLines(cleanMarkdownForPdf(comp.title), 11, 72, ink, 16);
      pushLines(cleanMarkdownForPdf(comp.summary), 10.5, 76, ink, 15);
      pushLines(`Σύγκλιση: ${cleanMarkdownForPdf(comp.keyParallel)}`, 10, 76, ink, 14.5);
      pushLines(`Διάκριση: ${cleanMarkdownForPdf(comp.keyDifference)}`, 10, 76, ink, 14.5);
      pushLines(`Πηγή Παράδοσης: ${cleanMarkdownForPdf(comp.sourceRef)}`, 9.5, 78, muted, 18);
    }
  }

  return assembleDejaVuPdf(entries, metrics);
}

interface PdfLineEntry {
  text: string;
  size: number;
  color: [number, number, number];
  leading: number;
}

function assembleDejaVuPdf(entries: PdfLineEntry[], metrics: TtfMetrics): Buffer {
  const usedGlyphs = new Map<number, number>(); // gid -> unicode
  const encodeUnicodeHex = (str: string): string => {
    let hex = '<';
    for (const ch of str) {
      const cp = ch.codePointAt(0) ?? 32;
      const gid = metrics.cmap.get(cp) ?? metrics.cmap.get(32) ?? 0;
      usedGlyphs.set(gid, cp);
      hex += gid.toString(16).padStart(4, '0');
    }
    return hex + '>';
  };

  // Split entries into pages (A4: 595 x 842)
  const pagesOps: string[] = [];
  let y = 785;
  let currentOps = '0.925 0.902 0.831 rg 0 0 595 842 re f\n0.615 0.615 0.549 RG 0.8 w 42 42 511 758 re S\n';

  for (const e of entries) {
    if (y - e.leading < 64) {
      pagesOps.push(currentOps);
      y = 785;
      currentOps = '0.925 0.902 0.831 rg 0 0 595 842 re f\n0.615 0.615 0.549 RG 0.8 w 42 42 511 758 re S\n';
    }
    if (e.text) {
      const hex = encodeUnicodeHex(e.text);
      currentOps += `BT /F1 ${e.size} Tf ${e.color[0]} ${e.color[1]} ${e.color[2]} rg 58 ${y} Td ${hex} Tj ET\n`;
    }
    y -= e.leading;
  }
  pagesOps.push(currentOps);

  // Build /W width array for used glyphs
  const sortedGids = Array.from(usedGlyphs.keys()).sort((a, b) => a - b);
  const widthsParts = sortedGids.map((g) => `${g} [${metrics.glyphWidths[g] ?? 600}]`);
  const wArray = `[${widthsParts.join(' ')}]`;

  // Build /ToUnicode CMap
  const bfChars = sortedGids
    .map((g) => `<${g.toString(16).padStart(4, '0')}> <${(usedGlyphs.get(g) ?? 32).toString(16).padStart(4, '0')}>`)
    .join('\n');
  const toUnicodeStream = `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <FFFF>
endcodespacerange
${sortedGids.length} beginbfchar
${bfChars}
endbfchar
endcmap
CMapName currentdict /CMap defineresource pop
end
end`;

  const compressedFont = zlib.deflateSync(metrics.fontBuffer);

  // Assemble PDF objects
  const objects: Buffer[] = [];
  const addObj = (content: string | Buffer): number => {
    objects.push(typeof content === 'string' ? Buffer.from(content, 'utf8') : content);
    return objects.length;
  };

  const catalogId = addObj(''); // 1
  const pagesId = addObj(''); // 2
  const fontType0Id = addObj(''); // 3
  const cidFontId = addObj(''); // 4
  const fontDescId = addObj(''); // 5
  const fontStreamId = addObj(
    Buffer.concat([
      Buffer.from(`<< /Length ${compressedFont.length} /Length1 ${metrics.fontBuffer.length} /Filter /FlateDecode >>\nstream\n`, 'utf8'),
      compressedFont,
      Buffer.from('\nendstream', 'utf8'),
    ]),
  ); // 6
  const toUnicodeId = addObj(
    `<< /Length ${Buffer.byteLength(toUnicodeStream, 'utf8')} >>\nstream\n${toUnicodeStream}\nendstream`,
  ); // 7

  const pageIds: number[] = [];
  for (const ops of pagesOps) {
    const compOps = zlib.deflateSync(Buffer.from(ops, 'utf8'));
    const contentId = addObj(
      Buffer.concat([
        Buffer.from(`<< /Length ${compOps.length} /Filter /FlateDecode >>\nstream\n`, 'utf8'),
        compOps,
        Buffer.from('\nendstream', 'utf8'),
      ]),
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontType0Id} 0 R >> >> >>`,
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = Buffer.from(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`, 'utf8');
  objects[pagesId - 1] = Buffer.from(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`,
    'utf8',
  );
  objects[fontType0Id - 1] = Buffer.from(
    `<< /Type /Font /Subtype /Type0 /BaseFont /DejaVuSans /Encoding /Identity-H /DescendantFonts [${cidFontId} 0 R] /ToUnicode ${toUnicodeId} 0 R >>`,
    'utf8',
  );
  objects[cidFontId - 1] = Buffer.from(
    `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /DejaVuSans /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fontDescId} 0 R /DW 600 /W ${wArray} /CIDToGIDMap /Identity >>`,
    'utf8',
  );
  objects[fontDescId - 1] = Buffer.from(
    `<< /Type /FontDescriptor /FontName /DejaVuSans /Flags 32 /FontBBox [${metrics.bbox.join(' ')}] /ItalicAngle 0 /Ascent ${Math.round((metrics.ascender * 1000) / metrics.unitsPerEm)} /Descent ${Math.round((metrics.descender * 1000) / metrics.unitsPerEm)} /CapHeight 729 /StemV 80 /FontFile2 ${fontStreamId} 0 R >>`,
    'utf8',
  );

  const chunks: Buffer[] = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'binary')];
  const offsets: number[] = [0];
  let byteOffset = chunks[0].length;

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteOffset);
    const header = Buffer.from(`${i + 1} 0 obj\n`, 'utf8');
    const footer = Buffer.from('\nendobj\n', 'utf8');
    chunks.push(header, objects[i], footer);
    byteOffset += header.length + objects[i].length + footer.length;
  }

  const xrefStart = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'utf8'));

  return Buffer.concat(chunks);
}
