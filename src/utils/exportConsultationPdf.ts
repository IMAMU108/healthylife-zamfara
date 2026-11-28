import { jsPDF } from 'jspdf';
import { AIChatSession, AIMessage } from '../services/aiProviders';

export type ExportLanguage = 'en' | 'ha';

function normalizePdfText(input: string): string {
  return input
    // Remove emojis and pictographic symbols unsupported by Helvetica
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    // Normalize typographic punctuation to ASCII
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00D7/g, 'x')
    // Normalize Hausa hooked Latin extensions to standard ASCII Hausa orthography for Helvetica
    .replace(/\u0198/g, 'K')
    .replace(/\u0199/g, 'k')
    .replace(/\u0181/g, 'B')
    .replace(/\u0253/g, 'b')
    .replace(/\u018A/g, 'D')
    .replace(/\u0257/g, 'd')
    .replace(/\u01B3/g, "'Y")
    .replace(/\u01B4/g, "'y")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

export function cleanMarkdownForPdf(rawText: string): string[] {
  const withoutSuggestions = rawText.replace(/SUGGESTIONS:\s*\[.*?\]\s*$/is, '').trim();

  const lines = withoutSuggestions.split(/\r?\n/);
  const cleanedLines: string[] = [];

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) {
      if (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1] !== '') {
        cleanedLines.push('');
      }
      continue;
    }

    // Skip markdown table divider rows (e.g. |---|---|)
    if (/^\|?[\s:-]+\|[\s|:-]*$/.test(line)) {
      continue;
    }

    // Convert table rows into readable separator-delimited items
    if (line.startsWith('|') && line.endsWith('|')) {
      line = line
        .slice(1, -1)
        .split('|')
        .map((cell) => cell.trim())
        .filter(Boolean)
        .join(' | ');
    }

    // Strip code fence lines
    if (line.startsWith('```')) {
      continue;
    }

    // Strip blockquote markers and markdown heading hashes
    line = line.replace(/^>\s?/, '').replace(/^#{1,6}\s+/, '');

    // Convert unordered markdown bullets to clean ASCII dash bullets
    if (/^[-*+]\s+/.test(line)) {
      line = `- ${line.replace(/^[-*+]\s+/, '')}`;
    }

    // Strip markdown links [label](url) -> label (url) or label
    line = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');

    // Strip bold/italic/inline code markers
    line = line
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/_(.*?)_/g, '$1')
      .replace(/`([^`]+)`/g, '$1');

    const normalized = normalizePdfText(line).replace(/\s{2,}/g, ' ').trim();
    if (normalized) {
      cleanedLines.push(normalized);
    }
  }

  return cleanedLines;
}

function getMessageSourceLabel(msg: AIMessage, lang: ExportLanguage): string {
  const isOffline =
    msg.isLive === false ||
    msg.providerId === 'local' ||
    (msg.provider || '').toLowerCase().includes('offline') ||
    (msg.provider || '').toLowerCase().includes('system');
  const isGemini =
    msg.providerId === 'gemini' ||
    (msg.provider || '').toLowerCase().includes('gemini');

  if (isOffline) {
    return lang === 'ha' ? 'Tushen Ilimin Gida (Offline)' : 'Offline Knowledge Base';
  }
  if (isGemini) {
    const label = lang === 'ha' ? 'Gemini AI Kai Tsaye' : 'Live Gemini AI';
    return msg.model ? `${label} (${msg.model})` : label;
  }
  const label = lang === 'ha' ? 'Meta AI Kai Tsaye' : 'Live Meta AI';
  return msg.model ? `${label} (${msg.model})` : label;
}

function summarizeSessionSources(messages: AIMessage[], lang: ExportLanguage): string {
  const assistantMessages = messages.filter((m) => m.role === 'assistant');
  if (assistantMessages.length === 0) {
    return lang === 'ha' ? 'HealthyLife AI' : 'HealthyLife AI';
  }
  const uniqueSources = Array.from(new Set(assistantMessages.map((m) => getMessageSourceLabel(m, lang))));
  return uniqueSources.join(' | ');
}

export function exportConsultationAsPdf(session: AIChatSession, lang: ExportLanguage): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 20;
  let cursorY = 0;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > bottomLimit) {
      doc.addPage();
      cursorY = 18;
    }
  };

  // 1. Title Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(13, 148, 136); // Teal 600 accent strip
  doc.rect(0, 34, pageWidth, 2.2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const titleText =
    lang === 'ha'
      ? 'HealthyLife Zamfara - Rahoton Shawarar Kiwon Lafiya ta AI'
      : 'HealthyLife Zamfara - AI Health Consultation Report';
  doc.text(titleText, marginX, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(153, 246, 228); // Teal 200
  const subtitleText =
    lang === 'ha'
      ? "Ilimin Kiwon Lafiyar Al'umma da Jagorar Lafiya a Jihar Zamfara"
      : 'Public Health Education & Community Guidance for Zamfara State';
  doc.text(subtitleText, marginX, 24);

  cursorY = 44;

  // 2. Consultation Metadata Card
  const sessionTitle = normalizePdfText(
    session.title || (lang === 'ha' ? 'Shawarar Kiwon Lafiya' : 'Health Consultation')
  );
  const exportedDate = normalizePdfText(new Date().toLocaleString());
  const languageLabel = lang === 'ha' ? 'Hausa (HA)' : 'English (EN)';
  const sourceSummary = normalizePdfText(summarizeSessionSources(session.messages, lang));

  const metaRows: [string, string][] = [
    [lang === 'ha' ? 'Taken Tattaunawa:' : 'Session Title:', sessionTitle],
    [lang === 'ha' ? 'Kwanan Wata:' : 'Date & Time:', exportedDate],
    [lang === 'ha' ? 'Harshe:' : 'Language:', languageLabel],
    [lang === 'ha' ? 'Tushen Amsa:' : 'Response Source:', sourceSummary]
  ];

  // Calculate dynamic metadata box height
  doc.setFontSize(9);
  let metaHeight = 10;
  const wrappedMetaRows = metaRows.map(([label, value]) => {
    const wrapped = doc.splitTextToSize(value, contentWidth - 40);
    metaHeight += Math.max(1, wrapped.length) * 4.8 + 1.5;
    return { label, wrapped };
  });

  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(marginX, cursorY, contentWidth, metaHeight, 3, 3, 'FD');

  let metaY = cursorY + 7;
  for (const row of wrappedMetaRows) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85); // Slate 700
    doc.text(row.label, marginX + 4, metaY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.text(row.wrapped, marginX + 36, metaY);
    metaY += Math.max(1, row.wrapped.length) * 4.8 + 1.5;
  }

  cursorY += metaHeight + 8;

  // 3. Section Header for Q&A Transcript
  ensureSpace(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 118, 110); // Teal 700
  doc.text(
    lang === 'ha' ? 'Tattaunawar Tambaya da Amsa' : 'Consultation Transcript (Q&A)',
    marginX,
    cursorY
  );
  cursorY += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, cursorY, marginX + contentWidth, cursorY);
  cursorY += 7;

  // 4. Readable Q&A Blocks
  for (const msg of session.messages) {
    const isUser = msg.role === 'user';
    const timeStr = normalizePdfText(
      new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
    const roleHeader = isUser
      ? `${lang === 'ha' ? 'TAMBAYAR MAI AMFANI' : 'USER QUESTION'} (${timeStr})`
      : `${lang === 'ha' ? 'AMSAR HEALTHYLIFE AI' : 'HEALTHYLIFE AI RESPONSE'} (${timeStr})`;
    const sourceBadge = !isUser ? normalizePdfText(getMessageSourceLabel(msg, lang)) : '';

    ensureSpace(16);

    // Role Heading Bar
    if (isUser) {
      doc.setFillColor(240, 253, 250); // Teal 50
      doc.setDrawColor(153, 246, 228);
    } else {
      doc.setFillColor(241, 245, 249); // Slate 100
      doc.setDrawColor(203, 213, 225);
    }
    doc.roundedRect(marginX, cursorY, contentWidth, 8, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(isUser ? 15 : 30, isUser ? 118 : 41, isUser ? 110 : 59);
    doc.text(roleHeader, marginX + 3.5, cursorY + 5.3);

    if (sourceBadge) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(71, 85, 105);
      doc.text(sourceBadge, marginX + contentWidth - 3.5, cursorY + 5.3, { align: 'right' });
    }

    cursorY += 12;

    // Clean Paragraph Content with Page-Break Support
    const paragraphs = cleanMarkdownForPdf(msg.content);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);

    for (const para of paragraphs) {
      if (!para) {
        cursorY += 2.5;
        continue;
      }

      const wrappedLines: string[] = doc.splitTextToSize(para, contentWidth - 4);
      for (const line of wrappedLines) {
        ensureSpace(5.5);
        doc.text(line, marginX + 2, cursorY);
        cursorY += 4.8;
      }
      cursorY += 1.6;
    }

    cursorY += 4;
  }

  // 5. Educational-Only Disclaimer & Emergency Referral Box
  const disclaimerHeading =
    lang === 'ha'
      ? 'SANARWAR ILIMI DA KIRAN GAGGAWA'
      : 'EDUCATIONAL NOTICE & EMERGENCY REFERRAL';
  const disclaimerBody =
    lang === 'ha'
      ? 'Wannan rahoton tattaunawa na ilimantarwa ne kawai kuma ba ya maye gurbin binciken likita, shawarar kwararru, ko kulawar asibiti. Idan akwai gaggawar lafiya a Jihar Zamfara, ku kira layin gaggawa na 112 kyauta nan take ko ku ziyarci FMC Gusau, Asibitin Kwararru na Yariman Bakura, ko Babban Asibiti mafi kusa.'
      : 'This consultation report is for public health education only and is not a substitute for professional medical diagnosis, clinical assessment, or treatment. For medical emergencies in Zamfara State, call the toll-free 112 Emergency Hotline immediately or visit FMC Gusau, Yariman Bakura Specialist Hospital, or your nearest certified General Hospital.';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  const wrappedDisclaimer: string[] = doc.splitTextToSize(disclaimerBody, contentWidth - 8);
  const boxHeight = 12 + wrappedDisclaimer.length * 4.5;

  ensureSpace(boxHeight + 4);

  doc.setFillColor(255, 251, 235); // Amber 50
  doc.setDrawColor(252, 211, 77); // Amber 300
  doc.roundedRect(marginX, cursorY, contentWidth, boxHeight, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14); // Amber 800
  doc.text(disclaimerHeading, marginX + 4, cursorY + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15); // Amber 900
  doc.text(wrappedDisclaimer, marginX + 4, cursorY + 12);

  // 6. Add Page Numbers Across All Pages
  const totalPages = doc.getNumberOfPages();
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    doc.setPage(pageNum);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const footerLabel =
      lang === 'ha'
        ? `HealthyLife Zamfara | Shafi ${pageNum} cikin ${totalPages}`
        : `HealthyLife Zamfara | Page ${pageNum} of ${totalPages}`;
    doc.text(normalizePdfText(footerLabel), pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  const filename = `HealthyLife-Zamfara-Consultation-${Date.now()}.pdf`;
  doc.save(filename);
  return filename;
}
