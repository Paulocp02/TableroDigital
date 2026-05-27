import type { FileType } from "@/types";

/**
 * Extracts the Google Drive file ID from various link formats
 */
export function extractDriveId(url: string): string | null {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/,
    /id=([a-zA-Z0-9_-]+)/,
    /\/d\/([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/**
 * Builds the preview URL for a Google Drive file.
 * - PDF  → Google Drive native viewer
 * - XLSX → Microsoft Office Online viewer (works with any .xlsx uploaded to Drive)
 */
export function buildPreviewUrl(driveUrl: string, type: FileType): string {
  const id = extractDriveId(driveUrl);
  if (!id) return driveUrl;
  if (type === "xlsx") {
    return `https://view.officeapps.live.com/op/embed.aspx?src=https://drive.google.com/uc?export=download%26id=${id}`;
  }
  return `https://drive.google.com/file/d/${id}/preview`;
}

/**
 * Builds the download/view URL for a Google Drive file
 */
export function buildDownloadUrl(driveUrl: string, type: FileType): string {
  const id = extractDriveId(driveUrl);
  if (!id) return driveUrl;
  if (type === "xlsx") {
    return `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`;
  }
  return `https://drive.google.com/file/d/${id}/view`;
}

/**
 * Validates that a Google Drive URL is valid and extracts its ID
 */
export function validateDriveUrl(url: string): {
  valid: boolean;
  id: string | null;
  error?: string;
} {
  if (!url || url.trim() === "") {
    return { valid: false, id: null, error: "El link no puede estar vacío" };
  }

  if (!url.includes("drive.google.com") && !url.includes("docs.google.com")) {
    return {
      valid: false,
      id: null,
      error: "El link debe ser de Google Drive o Google Docs",
    };
  }

  const id = extractDriveId(url);
  if (!id) {
    return {
      valid: false,
      id: null,
      error:
        "No se pudo extraer el ID del archivo. Verifica que el link sea correcto.",
    };
  }

  return { valid: true, id };
}
