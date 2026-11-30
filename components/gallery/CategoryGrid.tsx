import type { Category } from "@/types/gallery";
import CategoryCard from "./CategoryCard";

type CategoryGridProps = {
  categories: Category[];
  hrefPrefix?: string;
  privateGallery?: boolean;
};

export default function CategoryGrid({
  categories,
  hrefPrefix = "/gallery",
  privateGallery = false,
}: CategoryGridProps) {
  if (categories.length === 0) {
    return <p>No categories found.</p>;
  }

  return (
    <>
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((category) => (
        <CategoryCard
          key={category.slug}
          category={category}
          hrefPrefix={hrefPrefix}
          privateGallery={privateGallery}
        />
      ))}
    </div>
    </>
  );
}