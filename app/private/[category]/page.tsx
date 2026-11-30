"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Album, Category } from "@/types/gallery";
import AlbumGrid from "@/components/gallery/AlbumGrid";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";
import GallerySort from "@/components/gallery/GallerySort";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PrivateCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const categorySlug = params.category as string;

  const [data, setData] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("name-asc");

  const sortedAlbums = useMemo(() => {
    const albums = [...(data?.albums ?? [])];

    switch (sortBy) {
      case "name-desc":
        return albums.sort((a, b) => b.name.localeCompare(a.name, "sv"));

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
        return albums.sort((a, b) => a.name.localeCompare(b.name, "sv"));
    }
  }, [data?.albums, sortBy]);

  useEffect(() => {
    async function fetchAlbums() {
      setLoading(true);

      try {
        const authResponse = await fetch(`${API_URL}/?action=status`, {
          credentials: "include",
        });

        const authData = await authResponse.json();

        if (!authData.authenticated) {
          router.replace("/private");
          return;
        }

        const categoriesResponse = await fetch(
          `${API_URL}/?scope=private`,
          { credentials: "include" }
        );

        if (!categoriesResponse.ok) {
          throw new Error("Could not fetch categories.");
        }

        const categoriesData = await categoriesResponse.json();
        const categories: Category[] = Array.isArray(categoriesData)
          ? categoriesData
          : categoriesData.categories ?? [];

        const currentCategory = categories.find(
          (item) => item.slug === categorySlug
        );

        if (!currentCategory) {
          throw new Error("Category not found.");
        }

        const response = await fetch(
          `${API_URL}/?scope=private&category=${encodeURIComponent(currentCategory.name)}`,
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Could not fetch albums.");
        }

        const result = await response.json();

        setData({
          ...currentCategory,
          albums: result.albums ?? [],
        });
      } catch (error) {
        console.error("Error fetching private albums:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchAlbums();
  }, [categorySlug, router]);

  if (loading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!data) {
    return <p className="p-6">Category not found.</p>;
  }

  return (
    <main className="px-6 py-10">
      <PreviousPageButton href="/private" />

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

      <AlbumGrid
        albums={sortedAlbums}
        categorySlug={categorySlug}
        hrefPrefix="/private"
        privateGallery
      />
    </main>
  );
}