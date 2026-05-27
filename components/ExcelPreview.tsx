"use client";

import { useState, useEffect } from "react";

interface ExcelPreviewProps {
  /** La preview_url del documento (formato Office Online con %26id=FILE_ID) */
  previewUrl: string;
  /** Nombre del documento, usado en mensajes de error */
  documentName: string;
}

/** Extrae el FILE_ID de la preview_url almacenada en Supabase.
 *  Soporta el formato Office Online:
 *  https://view.officeapps.live.com/op/embed.aspx?src=...%26id=FILE_ID
 *  y también el formato directo de Drive (por si hay docs viejos):
 *  https://drive.google.com/file/d/FILE_ID/preview
 */
function extractFileId(previewUrl: string): string | null {
  // Decodifica %26 → & para normalizar la URL
  const decoded = previewUrl.replace(/%26/g, "&");

  const patterns = [
    /[?&]id=([a-zA-Z0-9_-]+)/, // ?id=... o &id=... (Office Online y uc?export)
    /\/file\/d\/([a-zA-Z0-9_-]+)/, // drive.google.com/file/d/ID
    /\/d\/([a-zA-Z0-9_-]+)/, // fallback genérico
  ];

  for (const re of patterns) {
    const m = decoded.match(re);
    if (m) return m[1];
  }
  return null;
}

type CellValue = string | number | boolean | null | undefined;
type SheetRow = CellValue[];

export default function ExcelPreview({
  previewUrl,
  documentName,
}: ExcelPreviewProps) {
  const [headers, setHeaders] = useState<CellValue[]>([]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [sheetName, setSheetName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError("");
      setRows([]);
      setHeaders([]);

      const fileId = extractFileId(previewUrl);
      if (!fileId) {
        setError("No se pudo extraer el ID del archivo desde la URL.");
        setIsLoading(false);
        return;
      }

      try {
        // 1. Proxy server-side para evitar CORS con Google Drive
        const res = await fetch(`/api/excel-preview?fileId=${fileId}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            (body as { error?: string }).error ??
              `Error al descargar el archivo (${res.status})`
          );
        }

        const buffer = await res.arrayBuffer();

        // 2. Parsear con SheetJS (importación dinámica para no cargar ~1 MB en el bundle inicial)
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(new Uint8Array(buffer), { type: "array" });

        const firstSheet = workbook.SheetNames[0];
        if (!firstSheet) throw new Error("El archivo no contiene hojas.");

        const worksheet = workbook.Sheets[firstSheet];

        // sheet_to_json con header:1 devuelve arrays de valores por fila
        const allRows = XLSX.utils.sheet_to_json<CellValue[]>(worksheet, {
          header: 1,
          defval: "", // celdas vacías → ""
          raw: false, // convierte fechas, números, etc. a string
        });

        if (cancelled) return;

        if (allRows.length === 0) {
          setError("La hoja está vacía.");
          setIsLoading(false);
          return;
        }

        // Primera fila = encabezados, resto = datos
        const [headerRow, ...dataRows] = allRows;
        setSheetName(firstSheet);
        setHeaders(headerRow ?? []);
        setRows(dataRows);
      } catch (err: unknown) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Error desconocido al cargar el archivo."
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [previewUrl]);

  // ─── Estados de carga / error ─────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-emerald-500 animate-spin" />
        <p className="text-sm font-medium">Cargando hoja de cálculo…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center flex-shrink-0">
          <svg
            className="w-7 h-7 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-gray-900 mb-1">
            No se pudo cargar el archivo
          </p>
          <p className="text-sm text-red-600 mb-3">{error}</p>
          <p className="text-xs text-gray-400">
            Asegúrate de que &quot;{documentName}&quot; está compartido como{" "}
            <strong>Cualquier persona con el link puede ver</strong> en Google
            Drive.
          </p>
        </div>
      </div>
    );
  }

  // ─── Tabla ────────────────────────────────────────────────────────────────

  // Determina el número de columnas considerando la fila más ancha
  const colCount = Math.max(
    headers.length,
    ...rows.map((r) => r.length)
  );

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-50">
      {/* Barra de info: nombre de la hoja + conteo */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-200 bg-white flex-shrink-0">
        <span className="text-lg">📊</span>
        <span className="text-sm font-medium text-gray-700">{sheetName}</span>
        <span className="text-xs text-gray-400">
          {rows.length} fila{rows.length !== 1 ? "s" : ""} ·{" "}
          {colCount} columna{colCount !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Tabla con scroll */}
      <div className="flex-1 overflow-auto">
        <table className="border-collapse text-sm min-w-full">
          {/* Encabezados */}
          <thead className="sticky top-0 z-10">
            <tr>
              {/* Columna de numeración de filas */}
              <th className="w-10 min-w-[2.5rem] px-2 py-2 border border-gray-300 bg-gray-700 text-gray-300 text-xs font-normal text-center select-none">
                #
              </th>
              {Array.from({ length: colCount }, (_, i) => (
                <th
                  key={i}
                  className="px-3 py-2 border border-gray-300 bg-gray-700 text-white font-semibold text-left whitespace-nowrap"
                >
                  {String(headers[i] ?? "")}
                </th>
              ))}
            </tr>
          </thead>

          {/* Filas de datos */}
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount + 1}
                  className="px-4 py-8 text-center text-gray-400 text-sm border border-gray-200 bg-white"
                >
                  Sin datos en esta hoja
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={
                    rowIdx % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }
                >
                  {/* Número de fila */}
                  <td className="px-2 py-1.5 border border-gray-200 text-gray-400 text-xs text-center select-none font-mono">
                    {rowIdx + 1}
                  </td>
                  {Array.from({ length: colCount }, (_, colIdx) => (
                    <td
                      key={colIdx}
                      className="px-3 py-1.5 border border-gray-200 text-gray-800 whitespace-nowrap max-w-xs overflow-hidden text-ellipsis"
                      title={String(row[colIdx] ?? "")}
                    >
                      {String(row[colIdx] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
