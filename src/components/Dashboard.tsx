"use client";

import { useState, useMemo, useCallback } from "react";
import { Item, Category, SortField, SortOrder } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/useToast";
import { useTheme } from "@/hooks/useTheme";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import ItemList from "@/components/items/ItemList";
import ItemFormModal from "@/components/items/ItemFormModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ToastContainer from "@/components/ui/ToastContainer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const ITEMS_PER_PAGE = 12;

const DEFAULT_CATEGORIES: Category[] = [
  { id: "1", name: "Technology", createdAt: new Date().toISOString() },
  { id: "2", name: "Design", createdAt: new Date().toISOString() },
  { id: "3", name: "Marketing", createdAt: new Date().toISOString() },
  { id: "4", name: "Finance", createdAt: new Date().toISOString() },
  { id: "5", name: "Operations", createdAt: new Date().toISOString() },
  { id: "6", name: "Other", createdAt: new Date().toISOString() },
];

export default function Dashboard() {
  const [items, setItems, isLoaded] = useLocalStorage<Item[]>("crud-items", []);
  const [categories] = useLocalStorage<Category[]>("crud-categories", DEFAULT_CATEGORIES);
  const { isDark, toggleTheme, isLoaded: themeLoaded } = useTheme();
  const { toasts, addToast, removeToast } = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);

  // Status counts
  const counts = useMemo(
    () => ({
      all: items.length,
      active: items.filter((i) => i.status === "active").length,
      inactive: items.filter((i) => i.status === "inactive").length,
      archived: items.filter((i) => i.status === "archived").length,
    }),
    [items]
  );

  // Filtered, searched, and sorted items
  const processedItems = useMemo(() => {
    let result = [...items];

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((i) => i.status === statusFilter);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "createdAt") {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else {
        cmp = a[sortField].localeCompare(b[sortField]);
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return result;
  }, [items, statusFilter, searchQuery, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(processedItems.length / ITEMS_PER_PAGE));
  const paginatedItems = useMemo(
    () =>
      processedItems.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      ),
    [processedItems, currentPage]
  );

  // Reset page on filter/search change
  const handleFilterChange = (filter: string) => {
    setStatusFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortField(field);
        setSortOrder("asc");
      }
    },
    [sortField]
  );

  // CRUD operations
  const handleSave = (
    data: Omit<Item, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => {
    if (data.id) {
      // Update
      setItems((prev) =>
        prev.map((i) =>
          i.id === data.id
            ? { ...i, ...data, updatedAt: new Date().toISOString() }
            : i
        )
      );
      addToast("Item updated successfully", "success");
    } else {
      // Create
      const newItem: Item = {
        id: crypto.randomUUID(),
        name: data.name,
        description: data.description,
        category: data.category,
        status: data.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      addToast("Item created successfully", "success");
    }
    setEditingItem(null);
  };

  const handleDelete = () => {
    if (!deletingItem) return;
    setItems((prev) => prev.filter((i) => i.id !== deletingItem.id));
    addToast("Item deleted successfully", "success");
    setDeletingItem(null);
  };

  const openEdit = (item: Item) => {
    setEditingItem(item);
    setFormModalOpen(true);
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormModalOpen(true);
  };

  // Don't render until localStorage is hydrated
  if (!isLoaded || !themeLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-[#0B0B0B]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#0B0B0B]">
      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activePage="dashboard"
          activeFilter={statusFilter}
          onFilterChange={handleFilterChange}
          counts={counts}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Dashboard
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage your items ({processedItems.length} total)
              </p>
            </div>
            <Button onClick={openAdd} size="md">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </Button>
          </div>

          {/* Search bar */}
          <div className="mb-6 w-full sm:max-w-md">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Items */}
          <ItemList
            items={paginatedItems}
            onEdit={openEdit}
            onDelete={(item) => setDeletingItem(item)}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
            isLoading={false}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 sm:gap-2 mt-8">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <span className="hidden sm:inline">Previous</span>
                <svg className="w-4 h-4 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              <div className="flex items-center gap-1">
                {(() => {
                  const pages: (number | string)[] = [];
                  if (totalPages <= 5) {
                    for (let i = 1; i <= totalPages; i++) pages.push(i);
                  } else {
                    pages.push(1);
                    if (currentPage > 3) pages.push("...");
                    const start = Math.max(2, currentPage - 1);
                    const end = Math.min(totalPages - 1, currentPage + 1);
                    for (let i = start; i <= end; i++) pages.push(i);
                    if (currentPage < totalPages - 2) pages.push("...");
                    pages.push(totalPages);
                  }
                  return pages.map((page, idx) =>
                    typeof page === "string" ? (
                      <span key={`dot-${idx}`} className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm">
                        ...
                      </span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          currentPage === page
                            ? "bg-emerald-500 text-white"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1a1a1a]"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  );
                })()}
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <span className="hidden sm:inline">Next</span>
                <svg className="w-4 h-4 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <ItemFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSave}
        item={editingItem}
        categories={categories}
      />

      <ConfirmModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
        title="Delete Item"
        message={`Are you sure you want to delete "${deletingItem?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
