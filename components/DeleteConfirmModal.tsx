"use client";

import type { Document } from "@/types";
import { getCategoryConfig } from "@/types";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

interface DeleteConfirmModalProps {
  document: Document | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteConfirmModal({
  document,
  onClose,
  onSuccess,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  if (!document) return null;

  const category = getCategoryConfig(document.category);

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");
    try {
      const { error: deleteError } = await supabase
        .from("documents")
        .delete()
        .eq("id", document.id);

      if (deleteError) throw deleteError;

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al eliminar el documento";
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onClose();
      }}
    >
      <div className="modal-content bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-7 h-7 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>

        <h2 className="font-semibold text-gray-900 mb-2">Eliminar documento</h2>
        <p className="text-sm text-gray-500 mb-1">
          ¿Estás seguro de que quieres eliminar este documento?
        </p>

        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium my-3"
          style={{
            backgroundColor: `${category.color}15`,
            color: category.color,
          }}
        >
          <span>{category.icon}</span>
          <span className="max-w-[200px] truncate">{document.name}</span>
        </div>

        <p className="text-xs text-gray-400 mb-5">
          El archivo en Google Drive no se eliminará, solo el registro en el
          portal.
        </p>

        {error && (
          <p className="text-xs text-red-600 mb-4 p-2 bg-red-50 rounded-lg">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="btn-secondary flex-1"
          >
            Cancelar
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="btn-danger flex-1"
          >
            {isDeleting ? (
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
                Eliminando…
              </>
            ) : (
              "Eliminar"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
