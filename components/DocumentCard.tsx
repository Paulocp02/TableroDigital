"use client";

import type { Document } from "@/types";
import { getCategoryConfig } from "@/types";

interface DocumentCardProps {
  document: Document;
  isAdmin: boolean;
  onPreview: (doc: Document) => void;
  onDelete: (doc: Document) => void;
}

export default function DocumentCard({
  document,
  isAdmin,
  onPreview,
  onDelete,
}: DocumentCardProps) {
  const category = getCategoryConfig(document.category);

  const formattedDate = new Date(document.created_at).toLocaleDateString(
    "es-ES",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  const typeColors = {
    pdf: {
      bg: "bg-red-50",
      text: "text-red-600",
      border: "border-red-200",
    },
    xlsx: {
      bg: "bg-green-50",
      text: "text-green-600",
      border: "border-green-200",
    },
  };

  const typeStyle = typeColors[document.type];

  return (
    <div
      className="group relative bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]"
      style={{ borderTop: `3px solid ${category.color}` }}
      onClick={() => onPreview(document)}
    >
      {/* Admin Delete Button */}
      {isAdmin && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(document);
          }}
          className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-red-50 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-100 hover:text-red-600"
          title="Eliminar documento"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      <div className="p-5">
        {/* Type Badge */}
        <div className="flex items-center justify-between mb-4">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${typeStyle.bg} ${typeStyle.text} ${typeStyle.border}`}
          >
            {document.type === "pdf" ? (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {document.type.toUpperCase()}
          </span>
          <span className="text-xl">{category.icon}</span>
        </div>

        {/* Document Name */}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-3 line-clamp-2 min-h-[2.5rem]">
          {document.name}
        </h3>

        {/* Category & Date */}
        <div className="flex items-center justify-between">
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${category.color}15`,
              color: category.color,
            }}
          >
            {category.label.split(" ")[0]}
          </span>
          <span className="text-xs text-gray-400">{formattedDate}</span>
        </div>
      </div>

      {/* Hover indicator */}
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: category.color }}
      />
    </div>
  );
}
