"use client";

type SortOption = {
  label: string;
  value: string;
};

type GallerySortProps = {
  value: string;
  options: SortOption[];
  onChange: (value: string) => void;
};

export default function GallerySort({
  value,
  options,
  onChange,
}: GallerySortProps) {
  return (
    <div className="flex items-center gap-3">
      <label htmlFor="gallery-sort" className="font-medium">
        Sort by:
      </label>

      <select
        id="gallery-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-[var(--border-color)] bg-background px-3 py-2 text-[var(--foreground)]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}