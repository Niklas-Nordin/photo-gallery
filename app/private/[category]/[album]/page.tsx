"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Album, Category } from "@/types/gallery";
import ImageGrid from "@/components/gallery/ImageGrid";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PrivateAlbumPage() {
  const params = useParams();
  const router = useRouter();

  const categorySlug = params.category as string;
  const albumSlug = params.album as string;

  const [data, setData] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchImages() {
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

        const albumsResponse = await fetch(
          `${API_URL}/?scope=private&category=${encodeURIComponent(currentCategory.name)}`,
          { credentials: "include" }
        );

        if (!albumsResponse.ok) {
          throw new Error("Could not fetch albums.");
        }

        const albumsData = await albumsResponse.json();
        const albums: Album[] = albumsData.albums ?? [];

        const currentAlbum = albums.find(
          (item) => item.slug === albumSlug
        );

        console.log("URL album slug:", albumSlug);
console.log("Albums from API:", albums);
console.log("Matched album:", currentAlbum);

        if (!currentAlbum) {
          throw new Error("Album not found.");
        }

        console.log("Category name:", currentCategory.name);
console.log("Album slug:", currentAlbum.slug);
console.log("Album folder:", currentAlbum.folder);
        const imagesResponse = await fetch(
          `${API_URL}/?scope=private&category=${encodeURIComponent(currentCategory.name)}&album=${encodeURIComponent(currentAlbum.slug)}`,
          { credentials: "include" }
        );

        if (!imagesResponse.ok) {
          throw new Error("Could not fetch images.");
        }

        const result: Album = await imagesResponse.json();
        console.log("Image response status:", imagesResponse.status);
console.log("Image response data:", result);

        setData(result);
      } catch (error) {
        console.error("Error fetching private images:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchImages();
  }, [categorySlug, albumSlug, router]);

  if (loading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!data) {
    return <p className="p-6">Album not found.</p>;
  }

  return (
    <main className="px-6 py-10">
      <PreviousPageButton href={`/private/${categorySlug}`} />

      <h1 className="mb-6 text-3xl font-bold">{data.name}</h1>

      <ImageGrid images={data.images ?? []} privateGallery />
    </main>
  );
}