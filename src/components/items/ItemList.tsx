"use client";

import { Item, SortField, SortOrder } from "@/types";
import ItemCard from "./ItemCard";

interface ItemListProps {
  items: Item[];
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  isLoading: boolean;
}

export default function ItemList({
  items,
  onEdit,
  onDelete,
  sortField,
  sortOrder,
  onSort,
  isLoading,
}: ItemListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-[#141414] border border-gray-200 dark:border-gray-800 rounded-xl p-5 animate-pulse"
          >
            <div className="flex justify-between mb-3">
              <div className="h-5 bg-gray-200 dark:bg-[#1a1a1a] rounded w-1/2" />
              <div className="h-5 bg-gray-200 dark:bg-[#1a1a1a] rounded w-16" />
            </div>
            <div className="h-4 bg-gray-200 dark:bg-[#1a1a1a] rounded w-20 mb-3" />
            <div className="space-y-2 mb-4">
              <div className="h-3 bg-gray-200 dark:bg-[#1a1a1a] rounded w-full" />
              <div className="h-3 bg-gray-200 dark:bg-[#1a1a1a] rounded w-3/4" />
            </div>
            <div className="h-3 bg-gray-200 dark:bg-[#1a1a1a] rounded w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 mb-4 bg-gray-100 dark:bg-[#141414] rounded-2xl flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          No items found
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          Get started by adding a new item using the button above.
        </p>
      </div>
    );
  }

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => onSort(field)}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
        sortField === field
          ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-500 dark:text-emerald-400"
          : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1a1a1a]"
      }`}
    >
      {label}
      {sortField === field && (
        <span className="ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>
      )}
    </button>
  );

  return (
    <div>
      {/* Sort bar */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 -mx-1 px-1">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">Sort by:</span>
        <SortButton field="name" label="Name" />
        <SortButton field="category" label="Category" />
        <SortButton field="status" label="Status" />
        <SortButton field="createdAt" label="Date" />
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
