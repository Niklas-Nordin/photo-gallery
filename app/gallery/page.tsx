
"use client";

import { useEffect, useState } from "react";
import type { Category, Album } from "@/types/gallery";
import CategoryGrid from "@/components/gallery/CategoryGrid";
import LatestAlbums from "@/components/gallery/LatestAlbums";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type LatestAlbum = Album & {
  categorySlug: string;
  timestamp: number;
};

export default function GalleryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [latestAlbums, setLatestAlbums] = useState<LatestAlbum[]>([]);
  const [loading, setLoading] = useState(true);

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

          <CategoryGrid categories={categories} />
        </>
      )}
    </main>
  );
}
