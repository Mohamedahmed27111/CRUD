"use client";

import { Item } from "@/types";
import Button from "@/components/ui/Button";

interface ItemCardProps {
  item: Item;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}

const statusColors = {
  active: "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300",
  inactive: "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300",
  archived: "bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400",
};

export default function ItemCard({ item, onEdit, onDelete }: ItemCardProps) {
  return (
    <div className="group bg-white dark:bg-[#141414] border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
            {item.name}
          </h3>
          <span className="inline-block mt-1 text-xs font-medium text-emerald-500 dark:text-emerald-400">
            {item.category}
          </span>
        </div>
        <span
          className={`ml-2 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[item.status]}`}
        >
          {item.status}
        </span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
        {item.description}
      </p>
      <div className="flex items-center justify-between">
        <time className="text-xs text-gray-400 dark:text-gray-500">
          {new Date(item.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </time>
        <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <Button size="sm" variant="ghost" onClick={() => onEdit(item)}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onDelete(item)}>
            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
}
