import crypto from "crypto";
import pdfParse from "pdf-parse";

export interface ParsedPdf {
  text: string;
  truncatedText: string;
  fullLength: number;
  pages: number;
  textHash: string;
  pageTexts: string[];
}

export interface PdfDiffResult {
  changedPages: number[];
  addedTextLength: number;
  estimatedMinutes: number;
  summaryText: string;
}

function normalizeText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export function createTextHash(text: string) {
  return crypto.createHash("sha256").update(normalizeText(text)).digest("hex");
}

function splitTextIntoEstimatedPages(text: string, pages: number) {
  const normalized = text.trim();
  if (!normalized || pages <= 0) return [];

  const pageCount = Math.max(1, pages);
  const chunkSize = Math.ceil(normalized.length / pageCount);

  return Array.from({ length: pageCount }, (_, index) => {
    const start = index * chunkSize;
    return normalized.slice(start, start + chunkSize);
  });
}

export async function parsePdfBuffer(buffer: Buffer): Promise<ParsedPdf> {
  const data = await pdfParse(buffer);
  const text = data.text.trim();
  const pages = data.numpages;
  const truncatedText =
    text.length > 5000 ? text.slice(0, 5000) + "\n...(이하 생략)" : text;

  return {
    text,
    truncatedText,
    fullLength: text.length,
    pages,
    textHash: createTextHash(text),
    pageTexts: splitTextIntoEstimatedPages(text, pages),
  };
}

export async function parsePdfFile(file: File): Promise<ParsedPdf> {
  const arrayBuffer = await file.arrayBuffer();
  return parsePdfBuffer(Buffer.from(arrayBuffer));
}

function pageChanged(previousText: string | undefined, nextText: string | undefined) {
  const previous = normalizeText(previousText ?? "");
  const next = normalizeText(nextText ?? "");

  if (!previous && !next) return false;
  if (!previous || !next) return true;
  if (createTextHash(previous) === createTextHash(next)) return false;

  const lengthDelta = Math.abs(next.length - previous.length);
  return lengthDelta > 20 || previous.slice(0, 120) !== next.slice(0, 120);
}

export function diffPdfTexts(
  previousText: string | null | undefined,
  nextText: string,
  previousPages: number,
  nextPages: number
): PdfDiffResult {
  const previous = previousText ?? "";
  const previousPageTexts = splitTextIntoEstimatedPages(previous, previousPages);
  const nextPageTexts = splitTextIntoEstimatedPages(nextText, nextPages);
  const maxPages = Math.max(previousPageTexts.length, nextPageTexts.length, nextPages);
  const changedPages: number[] = [];

  for (let index = 0; index < maxPages; index++) {
    if (pageChanged(previousPageTexts[index], nextPageTexts[index])) {
      changedPages.push(index + 1);
    }
  }

  const addedTextLength = Math.max(0, normalizeText(nextText).length - normalizeText(previous).length);
  const estimatedMinutes = Math.min(
    180,
    Math.max(10, (changedPages.length || (addedTextLength > 0 ? 1 : 0)) * 10)
  );

  const summaryText = nextText.length > 2000 ? nextText.slice(0, 2000) : nextText;

  return {
    changedPages,
    addedTextLength,
    estimatedMinutes,
    summaryText,
  };
}
