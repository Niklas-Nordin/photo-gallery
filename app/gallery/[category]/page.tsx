"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import type { Category } from "@/types/gallery";
import AlbumGrid from "@/components/gallery/AlbumGrid";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";
import GallerySort from "@/components/gallery/GallerySort";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CategoryPage() {
  const params = useParams();
  const category = params.category as string;

  const [data, setData] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("name-asc");

  const sortedAlbums = useMemo(() => {
  const albums = [...(data?.albums ?? [])];

  switch (sortBy) {
    case "name-desc":
      return albums.sort((a, b) =>
        b.name.localeCompare(a.name, "sv")
      );

    case "newest":
      return albums.sort(
        (a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0)
      );

    case "oldest":
      return albums.sort(
        (a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0)
      );

    case "images-desc":
      return albums.sort(
        (a, b) => (b.imageCount ?? 0) - (a.imageCount ?? 0)
      );

    case "images-asc":
      return albums.sort(
        (a, b) => (a.imageCount ?? 0) - (b.imageCount ?? 0)
      );

    case "name-asc":
    default:
      return albums.sort((a, b) =>
        a.name.localeCompare(b.name, "sv")
      );
    }
  }, [data?.albums, sortBy]);

  useEffect(() => {
    async function fetchAlbums() {
      setLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/?category=${encodeURIComponent(category)}`
        );

        if (!response.ok) {
          throw new Error("Could not fetch albums");
        }

        const result: Category = await response.json();
        setData(result);
      } catch (error) {
        console.error("Error fetching albums:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchAlbums();
  }, [category]);

  if (loading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!data) {
    return <p className="p-6">Category not found.</p>;
  }

  return (
    <main className="px-6 py-10">
      <PreviousPageButton />
      <h1 className="mb-6 text-3xl font-bold">{data.name}</h1>

      <div className="mb-6 flex justify-end">
        <GallerySort
          value={sortBy}
          onChange={setSortBy}
          options={[
            { label: "Name A–Ö", value: "name-asc" },
            { label: "Name Ö–A", value: "name-desc" },
            { label: "Newest first", value: "newest" },
            { label: "Oldest first", value: "oldest" },
            { label: "Most images", value: "images-desc" },
            { label: "Fewest images", value: "images-asc" },
          ]}
        />
      </div>

      <AlbumGrid albums={sortedAlbums} categorySlug={category} />
    </main>
  );
}