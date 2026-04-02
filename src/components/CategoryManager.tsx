"use client";

import { useState } from "react";
import { Category } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useTheme } from "@/hooks/useTheme";
import { useToast } from "@/hooks/useToast";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ToastContainer from "@/components/ui/ToastContainer";

const DEFAULT_CATEGORIES: Category[] = [
  { id: "1", name: "Technology", createdAt: new Date().toISOString() },
  { id: "2", name: "Design", createdAt: new Date().toISOString() },
  { id: "3", name: "Marketing", createdAt: new Date().toISOString() },
  { id: "4", name: "Finance", createdAt: new Date().toISOString() },
  { id: "5", name: "Operations", createdAt: new Date().toISOString() },
  { id: "6", name: "Other", createdAt: new Date().toISOString() },
];

export default function CategoryManager() {
  const [categories, setCategories, isLoaded] = useLocalStorage<Category[]>(
    "crud-categories",
    DEFAULT_CATEGORIES
  );
  const { isDark, toggleTheme, isLoaded: themeLoaded } = useTheme();
  const { toasts, addToast, removeToast } = useToast();

  const [newCategoryName, setNewCategoryName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [error, setError] = useState("");

  const validate = (name: string, excludeId?: string) => {
    if (!name.trim()) return "Category name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    const duplicate = categories.find(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.id !== excludeId
    );
    if (duplicate) return "Category already exists";
    return "";
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate(newCategoryName);
    if (err) {
      setError(err);
      return;
    }
    const newCategory: Category = {
      id: crypto.randomUUID(),
      name: newCategoryName.trim(),
      createdAt: new Date().toISOString(),
    };
    setCategories((prev) => [...prev, newCategory]);
    setNewCategoryName("");
    setError("");
    addToast(`Category "${newCategory.name}" added`, "success");
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setEditName(category.name);
    setError("");
  };

  const handleSaveEdit = () => {
    if (!editingCategory) return;
    const err = validate(editName, editingCategory.id);
    if (err) {
      setError(err);
      return;
    }
    setCategories((prev) =>
      prev.map((c) =>
        c.id === editingCategory.id ? { ...c, name: editName.trim() } : c
      )
    );
    addToast(`Category renamed to "${editName.trim()}"`, "success");
    setEditingCategory(null);
    setEditName("");
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setEditName("");
    setError("");
  };

  const handleDelete = () => {
    if (!deletingCategory) return;
    setCategories((prev) => prev.filter((c) => c.id !== deletingCategory.id));
    addToast(`Category "${deletingCategory.name}" deleted`, "success");
    setDeletingCategory(null);
  };

  if (!isLoaded || !themeLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-[#0B0B0B]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#0B0B0B]">
      <Navbar isDark={isDark} onToggleTheme={toggleTheme} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} activePage="categories" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Categories
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Manage categories for your items ({categories.length} total)
            </p>
          </div>

          {/* Add Category Form */}
          <form onSubmit={handleAdd} className="mb-8">
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Enter category name..."
                  value={newCategoryName}
                  onChange={(e) => {
                    setNewCategoryName(e.target.value);
                    if (error && !editingCategory) setError("");
                  }}
                  error={!editingCategory ? error : undefined}
                />
              </div>
              <Button type="submit" size="md">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add
              </Button>
            </div>
          </form>

          {/* Category List */}
          <div className="space-y-2">
            {categories.length === 0 ? (
              <div className="text-center py-16">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No categories yet</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Add your first category above</p>
              </div>
            ) : (
              categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-4 bg-white dark:bg-[#141414] rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-md transition-all duration-200 group"
                >
                  {editingCategory?.id === category.id ? (
                    <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                      <div className="flex-1">
                        <Input
                          value={editName}
                          onChange={(e) => {
                            setEditName(e.target.value);
                            if (error) setError("");
                          }}
                          error={error}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEdit();
                            if (e.key === "Escape") handleCancelEdit();
                          }}
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" onClick={handleSaveEdit}>
                          Save
                        </Button>
                        <Button size="sm" variant="secondary" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-emerald-500 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {category.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(category)}
                          className="p-2 text-gray-400 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Edit category"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setDeletingCategory(category)}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
                          title="Delete category"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        </main>
      </div>

      <ConfirmModal
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${deletingCategory?.name}"? Items using this category won't be affected.`}
        confirmText="Delete"
        variant="danger"
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
