import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfTextItem {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

function normalizeExtractedPageLines(items: PdfTextItem[]): string {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const item of items) {
    const text = item.str ?? '';
    const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = text;
    } else {
      if (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
        currentLine += ' ';
      }
      currentLine += text;
    }

    if (item.hasEOL) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = '';
      lastY = null;
    } else if (y !== null) {
      lastY = y;
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractFromUint8Array(data: Uint8Array): Promise<{ text: string; numPages: number }> {
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageStr = normalizeExtractedPageLines(content.items as PdfTextItem[]);
    if (pageStr) {
      pageTexts.push(pageStr);
    }
  }

  return {
    text: pageTexts.join('\n\n'),
    numPages: pdf.numPages,
  };
}

export async function extractTextFromPdfFile(
  file: File
): Promise<{ text: string; numPages: number }> {
  const buffer = await file.arrayBuffer();
  return extractFromUint8Array(new Uint8Array(buffer));
}

export async function extractTextFromPdfUrl(
  url: string
): Promise<{ text: string; numPages: number }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Não foi possível carregar o PDF (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  return extractFromUint8Array(new Uint8Array(buffer));
}
