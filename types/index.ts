export type Category = "diarias" | "representantes" | "vigilancia";
export type FileType = "pdf" | "xlsx";

export interface Document {
  id: string;
  name: string;
  category: Category;
  type: FileType;
  preview_url: string;
  download_url: string;
  created_at: string;
}

export interface CategoryConfig {
  id: Category;
  label: string;
  icon: string;
  color: string;
  colorClass: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "diarias",
    label: "Consideraciones Diarias",
    icon: "📅",
    color: "#F59E0B",
    colorClass: "cat-daily",
    borderClass: "border-cat-daily",
    bgClass: "bg-amber-500",
    textClass: "text-amber-600",
  },
  {
    id: "representantes",
    label: "Programa de Representantes",
    icon: "👥",
    color: "#3B82F6",
    colorClass: "cat-reps",
    borderClass: "border-cat-reps",
    bgClass: "bg-blue-500",
    textClass: "text-blue-600",
  },
  {
    id: "vigilancia",
    label: "Programa de Vigilancia",
    icon: "🛡️",
    color: "#10B981",
    colorClass: "cat-watch",
    borderClass: "border-cat-watch",
    bgClass: "bg-emerald-500",
    textClass: "text-emerald-600",
  },
];

export function getCategoryConfig(id: Category): CategoryConfig {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
