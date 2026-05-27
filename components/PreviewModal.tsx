"use client";

import { useState, useEffect } from "react";
import type { Document } from "@/types";
import { getCategoryConfig } from "@/types";
import ExcelPreview from "@/components/ExcelPreview";

interface PreviewModalProps {
  document: Document | null;
  onClose: () => void;
}

export default function PreviewModal({ document, onClose }: PreviewModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
    setIframeError(false);

    if (!document) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [document, onClose]);

  if (!document) return null;

  const category = getCategoryConfig(document.category);
  const isExcel = document.type === "xlsx";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content bg-white rounded-2xl overflow-hidden flex flex-col w-full max-w-6xl h-[90vh] shadow-2xl">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 px-5 py-4 border-b flex-shrink-0"
          style={{ borderColor: `${category.color}30` }}
        >
          <span className="text-2xl flex-shrink-0">{category.icon}</span>
          <div className="flex-1 min-w-0">
            <p
              className="text-xs font-medium mb-0.5"
              style={{ color: category.color }}
            >
              {category.label}
            </p>
            <h2 className="font-semibold text-gray-900 truncate text-sm">
              {document.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                isExcel
                  ? "bg-green-50 text-green-600 border border-green-200"
                  : "bg-red-50 text-red-600 border border-red-200"
              }`}
            >
              {document.type.toUpperCase()}
            </span>

            <a
              href={document.download_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs px-3 py-2"
              onClick={(e) => e.stopPropagation()}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span className="hidden sm:inline">Descargar</span>
            </a>

            <button
              onClick={onClose}
              className="flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Contenido ────────────────────────────────────────────────────── */}
        <div className="flex-1 relative overflow-hidden">
          {isExcel ? (
            /* Excel: SheetJS renderiza la tabla directamente */
            <ExcelPreview
              previewUrl={document.preview_url}
              documentName={document.name}
            />
          ) : (
            /* PDF: iframe con Google Drive viewer */
            <div className="relative w-full h-full bg-gray-50">
              {/* Spinner mientras carga */}
              {!iframeLoaded && !iframeError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
                  <div
                    className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin"
                    style={{
                      borderColor: `${category.color}40`,
                      borderTopColor: category.color,
                    }}
                  />
                  <p className="text-sm text-gray-500 font-medium">
                    Cargando documento…
                  </p>
                </div>
              )}

              {/* Error de iframe */}
              {iframeError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-red-400"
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
                      No se pudo cargar el documento
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      Asegúrate de que el documento está compartido como
                      &quot;Cualquier persona con el link puede ver&quot;
                    </p>
                    <a
                      href={document.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-sm"
                    >
                      Abrir en Google Drive
                    </a>
                  </div>
                </div>
              )}

              <iframe
                key={document.id}
                src={document.preview_url}
                className={`w-full h-full border-0 transition-opacity duration-300 ${
                  iframeLoaded ? "opacity-100" : "opacity-0"
                }`}
                onLoad={() => setIframeLoaded(true)}
                onError={() => {
                  setIframeError(true);
                  setIframeLoaded(true);
                }}
                title={document.name}
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              />
            </div>
          )}
        </div>

        {/* ── Barra de acento inferior ─────────────────────────────────────── */}
        <div
          className="h-1 flex-shrink-0"
          style={{ backgroundColor: category.color }}
        />
      </div>
    </div>
  );
}
