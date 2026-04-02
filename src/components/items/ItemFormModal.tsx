"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { Item, Category } from "@/types";

interface ItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<Item, "id" | "createdAt" | "updatedAt"> & { id?: string }) => void;
  item?: Item | null;
  categories?: Category[];
}

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
];

export default function ItemFormModal({ isOpen, onClose, onSave, item, categories = [] }: ItemFormModalProps) {
  const categoryOptions = [
    { value: "", label: "Select category" },
    ...categories.map((c) => ({ value: c.name, label: c.name })),
  ];
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<Item["status"]>("active");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setCategory(item.category);
      setStatus(item.status);
    } else {
      setName("");
      setDescription("");
      setCategory("");
      setStatus("active");
    }
    setErrors({});
  }, [item, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    else if (name.trim().length < 2) newErrors.name = "Name must be at least 2 characters";
    if (!description.trim()) newErrors.description = "Description is required";
    else if (description.trim().length < 5) newErrors.description = "Description must be at least 5 characters";
    if (!category) newErrors.category = "Category is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...(item ? { id: item.id } : {}),
      name: name.trim(),
      description: description.trim(),
      category,
      status,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Item" : "Add New Item"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          placeholder="Enter item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          autoFocus
        />
        <div className="w-full">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            placeholder="Enter item description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg text-sm transition-colors duration-200
              bg-white dark:bg-[#141414]
              text-gray-900 dark:text-gray-100
              border-gray-300 dark:border-gray-700
              placeholder-gray-400 dark:placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent
              resize-none
              ${errors.description ? "border-red-500 focus:ring-red-500" : ""}`}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-500 dark:text-red-400">{errors.description}</p>
          )}
        </div>
        <Select
          label="Category"
          options={categoryOptions}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          error={errors.category}
        />
        <Select
          label="Status"
          options={statusOptions}
          value={status}
          onChange={(e) => setStatus(e.target.value as Item["status"])}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {item ? "Save Changes" : "Add Item"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
