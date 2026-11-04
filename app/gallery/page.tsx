
"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category, Album } from "@/types/gallery";
import CategoryGrid from "@/components/gallery/CategoryGrid";
import LatestAlbums from "@/components/gallery/LatestAlbums";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";
import GallerySort from "@/components/gallery/GallerySort";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type LatestAlbum = Album & {
  categorySlug: string;
  timestamp: number;
};

export default function GalleryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [latestAlbums, setLatestAlbums] = useState<LatestAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("latest");

  const sortedCategories = useMemo(() => {
  const sorted = [...categories];

  switch (sortBy) {
    case "name-desc":
      return sorted.sort((a, b) =>
        b.name.localeCompare(a.name, "sv")
      );

    case "albums-desc":
      return sorted.sort(
        (a, b) => (b.albumCount ?? 0) - (a.albumCount ?? 0)
      );

    case "albums-asc":
      return sorted.sort(
        (a, b) => (a.albumCount ?? 0) - (b.albumCount ?? 0)
      );

    case "name-asc":
      default:
        return sorted.sort((a, b) =>
          a.name.localeCompare(b.name, "sv")
        );
    }
  }, [categories, sortBy]);

  useEffect(() => {
    async function fetchGalleryData() {
      try {
        const [categoriesResponse, latestResponse] = await Promise.all([
          fetch(`${API_URL}/`),
          fetch(`${API_URL}/?latest=5`),
        ]);

        if (!categoriesResponse.ok || !latestResponse.ok) {
          throw new Error("Could not fetch gallery data");
        }

        const categoriesData: Category[] =
          await categoriesResponse.json();

        const latestData: LatestAlbum[] =
          await latestResponse.json();

        setCategories(categoriesData);
        setLatestAlbums(latestData);
      } catch (error) {
        console.error("Error fetching gallery data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchGalleryData();
  }, []);

  return (
    <main className="px-6 py-10">

      <PreviousPageButton />

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {latestAlbums.length > 0 && (
            <LatestAlbums
              albums={latestAlbums}
              hrefPrefix="/gallery"
            />
          )}

          <h1 className="mb-6 text-3xl font-bold">
            Categories
          </h1>
          <p className="mb-6 text-[var(--wine-red)]/80">
            Choose a category to view its albums.
          </p>

          <div className="mb-6 flex justify-end">
            <GallerySort
              value={sortBy}
              onChange={setSortBy}
              options={[
                { label: "Name A–Ö", value: "name-asc" },
                { label: "Name Ö–A", value: "name-desc" },
                { label: "Most albums", value: "albums-desc" },
                { label: "Fewest albums", value: "albums-asc" },
              ]}
            />
          </div>

          <CategoryGrid categories={sortedCategories} />
        </>
      )}
    </main>
  );
}
