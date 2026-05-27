"use client";

import { useState } from "react";
import type { Category, FileType } from "@/types";
import { CATEGORIES } from "@/types";
import { validateDriveUrl, buildPreviewUrl, buildDownloadUrl } from "@/lib/drive";
import { supabase } from "@/lib/supabase";

interface AddDocumentModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddDocumentModal({
  onClose,
  onSuccess,
}: AddDocumentModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("diarias");
  const [type, setType] = useState<FileType>("pdf");
  const [driveUrl, setDriveUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleDriveUrlChange = (val: string) => {
    setDriveUrl(val);
    if (val.trim()) {
      const result = validateDriveUrl(val);
      setUrlError(result.valid ? "" : (result.error ?? ""));
    } else {
      setUrlError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!name.trim()) {
      setSubmitError("El nombre del documento es requerido");
      return;
    }

    const urlValidation = validateDriveUrl(driveUrl);
    if (!urlValidation.valid) {
      setUrlError(urlValidation.error ?? "Link inválido");
      return;
    }

    setIsSubmitting(true);

    try {
      const preview_url = buildPreviewUrl(driveUrl, type);
      const download_url = buildDownloadUrl(driveUrl, type);

      const { error } = await supabase.from("documents").insert({
        name: name.trim(),
        category,
        type,
        preview_url,
        download_url,
      });

      if (error) throw error;

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al guardar el documento";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">Subir documento</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Agrega un archivo desde Google Drive
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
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

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Document Name */}
          <div>
            <label className="label" htmlFor="doc-name">
              Nombre del documento
            </label>
            <input
              id="doc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Ej: Consideraciones 26 mayo 2026"
              autoFocus
            />
          </div>

          {/* Category */}
          <div>
            <label className="label">Categoría</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-xs font-medium transition-all ${
                    category === cat.id
                      ? "text-white"
                      : "border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200"
                  }`}
                  style={
                    category === cat.id
                      ? { backgroundColor: cat.color, borderColor: cat.color }
                      : {}
                  }
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="leading-tight text-center">
                    {cat.id === "diarias"
                      ? "Diarias"
                      : cat.id === "representantes"
                        ? "Representantes"
                        : "Vigilancia"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* File Type */}
          <div>
            <label className="label">Tipo de archivo</label>
            <div className="grid grid-cols-2 gap-2">
              {(["pdf", "xlsx"] as FileType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    type === t
                      ? t === "pdf"
                        ? "border-red-500 bg-red-50 text-red-600"
                        : "border-green-500 bg-green-50 text-green-600"
                      : "border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200"
                  }`}
                >
                  <span>{t === "pdf" ? "📄" : "📊"}</span>
                  <span>{t.toUpperCase()}</span>
                  {type === t && (
                    <svg
                      className="w-4 h-4 ml-auto"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Drive URL */}
          <div>
            <label className="label" htmlFor="drive-url">
              Link de Google Drive
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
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
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </div>
              <input
                id="drive-url"
                type="url"
                value={driveUrl}
                onChange={(e) => handleDriveUrlChange(e.target.value)}
                className={`input-field pl-10 ${urlError ? "border-red-400 focus:border-red-500 focus:ring-red-100" : ""}`}
                placeholder="https://drive.google.com/file/d/..."
              />
            </div>
            {urlError && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {urlError}
              </p>
            )}
            {!urlError && driveUrl && (
              <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Link válido de Google Drive
              </p>
            )}
            <p className="mt-1.5 text-xs text-gray-400">
              El archivo debe estar compartido como &quot;Cualquier persona con
              el link puede ver&quot;
            </p>
          </div>

          {/* Submit Error */}
          {submitError && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
              <svg
                className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-xs text-red-700">{submitError}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !!urlError || !name.trim() || !driveUrl}
              className="btn-primary flex-1"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Guardando…
                </>
              ) : (
                <>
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
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Guardar documento
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
