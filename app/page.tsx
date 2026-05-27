"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import type { Document, Category } from "@/types";
import { CATEGORIES, getCategoryConfig } from "@/types";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import DocumentCard from "@/components/DocumentCard";
import PreviewModal from "@/components/PreviewModal";
import AddDocumentModal from "@/components/AddDocumentModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import LoginModal from "@/components/LoginModal";

export default function PortalPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [isAdmin, setIsAdmin] = useState(false);

  // Modals
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments((data as Document[]) ?? []);
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check auth state on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session);
    });

    fetchDocuments();

    return () => subscription.unsubscribe();
  }, [fetchDocuments]);

  // Filtered documents
  const filteredDocuments = documents.filter((doc) => {
    const matchesCategory =
      activeCategory === "all" || doc.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Group by category
  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    docs: filteredDocuments.filter((d) => d.category === cat.id),
  }));

  const handleLogout = async () => {
    await supabase.auth.signOut();
    showToast("Sesión cerrada correctamente");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("✓ Link del tablero copiado al portapapeles");
    } catch {
      showToast("No se pudo copiar el link", "error");
    }
  };

  const totalCount = filteredDocuments.length;

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar */}
      <Sidebar
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        isAdmin={isAdmin}
        onLoginClick={() => setShowLoginModal(true)}
        onLogoutClick={handleLogout}
        onShareClick={handleShare}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 px-4 md:px-6 py-4">
            {/* Title (mobile) */}
            <div className="flex-1 min-w-0">
              <h1 className="font-semibold text-gray-900 text-base md:text-lg leading-tight">
                {activeCategory === "all"
                  ? "Todos los documentos"
                  : getCategoryConfig(activeCategory).label}
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {isLoading
                  ? "Cargando…"
                  : `${totalCount} documento${totalCount !== 1 ? "s" : ""}`}
              </p>
            </div>

            {/* Search */}
            <div className="relative hidden sm:block w-64">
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
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar documentos…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9 py-2 text-sm w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Admin: Upload button */}
            {isAdmin && (
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary text-sm"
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span className="hidden sm:inline">Subir documento</span>
                <span className="sm:hidden">Subir</span>
              </button>
            )}
          </div>

          {/* Mobile Search */}
          <div className="px-4 pb-3 sm:hidden">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar documentos…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9 py-2 text-sm w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Admin indicator */}
          {isAdmin && (
            <div className="px-4 md:px-6 pb-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-xs font-medium text-amber-700">
                  Modo Administrador
                </span>
              </div>
            </div>
          )}
        </header>

        {/* Content */}
        <div className="flex-1 px-4 md:px-6 py-6">
          {isLoading ? (
            <LoadingSkeleton />
          ) : filteredDocuments.length === 0 ? (
            <EmptyState
              searchQuery={searchQuery}
              activeCategory={activeCategory}
              isAdmin={isAdmin}
              onAddClick={() => setShowAddModal(true)}
            />
          ) : activeCategory === "all" ? (
            // Show grouped by category
            <div className="space-y-10">
              {grouped
                .filter((g) => g.docs.length > 0)
                .map((group) => (
                  <section key={group.id}>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xl">{group.icon}</span>
                      <h2 className="font-semibold text-gray-700 text-sm">
                        {group.label}
                      </h2>
                      <span
                        className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${group.color}15`,
                          color: group.color,
                        }}
                      >
                        {group.docs.length}
                      </span>
                      <div
                        className="flex-1 h-px ml-2"
                        style={{ backgroundColor: `${group.color}25` }}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {group.docs.map((doc) => (
                        <DocumentCard
                          key={doc.id}
                          document={doc}
                          isAdmin={isAdmin}
                          onPreview={setPreviewDoc}
                          onDelete={setDeleteDoc}
                        />
                      ))}
                    </div>
                  </section>
                ))}
            </div>
          ) : (
            // Show flat list for a specific category
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDocuments.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  document={doc}
                  isAdmin={isAdmin}
                  onPreview={setPreviewDoc}
                  onDelete={setDeleteDoc}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all modal-overlay ${
            toast.type === "success" ? "bg-gray-900" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? (
            <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          )}
          {toast.message}
        </div>
      )}

      {/* Modals */}
      <PreviewModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
      {showAddModal && (
        <AddDocumentModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            fetchDocuments();
            showToast("Documento agregado correctamente");
          }}
        />
      )}
      {deleteDoc && (
        <DeleteConfirmModal
          document={deleteDoc}
          onClose={() => setDeleteDoc(null)}
          onSuccess={() => {
            fetchDocuments();
            showToast("Documento eliminado");
          }}
        />
      )}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onSuccess={() => showToast("Sesión iniciada como administrador")}
        />
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-10">
      {CATEGORIES.map((cat) => (
        <div key={cat.id}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-5 w-5 rounded bg-gray-200 animate-pulse" />
            <div className="h-4 w-40 rounded bg-gray-200 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-100 p-5 h-36 animate-pulse"
                style={{ borderTop: `3px solid ${cat.color}40` }}
              >
                <div className="flex justify-between mb-4">
                  <div className="h-6 w-12 rounded-md bg-gray-100" />
                  <div className="h-6 w-6 rounded bg-gray-100" />
                </div>
                <div className="h-4 w-3/4 rounded bg-gray-100 mb-2" />
                <div className="h-4 w-1/2 rounded bg-gray-100 mb-4" />
                <div className="h-3 w-16 rounded-full bg-gray-100" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  searchQuery,
  activeCategory,
  isAdmin,
  onAddClick,
}: {
  searchQuery: string;
  activeCategory: Category | "all";
  isAdmin: boolean;
  onAddClick: () => void;
}) {
  const category =
    activeCategory !== "all" ? getCategoryConfig(activeCategory) : null;

  if (searchQuery) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"
            />
          </svg>
        </div>
        <p className="font-semibold text-gray-900 mb-1">
          Sin resultados para &quot;{searchQuery}&quot;
        </p>
        <p className="text-sm text-gray-500">
          Intenta con otro término de búsqueda
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl"
        style={{ backgroundColor: category ? `${category.color}15` : "#F1F5F9" }}
      >
        {category ? category.icon : "📋"}
      </div>
      <p className="font-semibold text-gray-900 mb-1">
        No hay documentos{category ? ` en ${category.label}` : ""}
      </p>
      {isAdmin ? (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            Sube el primer documento para esta categoría
          </p>
          <button onClick={onAddClick} className="btn-primary">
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
            Subir primer documento
          </button>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          No hay documentos disponibles por el momento
        </p>
      )}
    </div>
  );
}
