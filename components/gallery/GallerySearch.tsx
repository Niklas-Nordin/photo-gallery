
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getThumbnailUrl(thumbnail: string) {
  if (thumbnail.startsWith("/gallery-api/")) {
    return new URL(thumbnail, API_URL).toString();
  }

  return `${API_URL}${thumbnail}`;
}

type SearchCategory = {
  name: string;
  slug: string;
};

type SearchAlbum = {
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  imageCount: number;
  covers: {
    name: string;
    thumbnail: string;
  }[];
};

type SearchResponse = {
  categories: SearchCategory[];
  albums: SearchAlbum[];
  privateCategories: SearchCategory[];
  privateAlbums: SearchAlbum[];
};

export default function GallerySearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResponse>({
    categories: [],
    albums: [],
    privateCategories: [],
    privateAlbums: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchRef = useRef<HTMLDivElement>(null);

  // Stäng sökpanelen vid klick utanför eller Escape.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Hämta sökresultat från PHP-API:t.
  useEffect(() => {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setResults({ categories: [], albums: [], privateCategories: [], privateAlbums: [] });
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        if (!API_URL) {
          throw new Error("API-adressen saknas.");
        }

      const response = await fetch(
        `${API_URL}/?search=${encodeURIComponent(searchTerm)}`,
        {
          signal: controller.signal,
          credentials: "include",
        }
      );

        if (!response.ok) {
          throw new Error("Sökningen kunde inte genomföras.");
        }

        const data: SearchResponse = await response.json();

        if (!controller.signal.aborted) {
          setResults(data);
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError("Kunde inte hämta sökresultaten. Försök igen.");
        setResults({ categories: [], albums: [], privateCategories: [], privateAlbums: [] });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  const hasQuery = query.trim().length > 0;
  const hasResults =
    results.categories.length > 0 ||
    results.albums.length > 0 ||
    results.privateCategories.length > 0 ||
    results.privateAlbums.length > 0;

  return (
    <div ref={searchRef} className="relative z-30 w-full">
      <label htmlFor="gallery-search" className="sr-only">
        Sök bland kategorier och album
      </label>

      {/* Sökfält */}
      <div className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-white px-3 py-2 text-[var(--coffee-text)]">

        {/* Förstoringsglas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 shrink-0 text-[var(--coffee-text)]"
        >
          <circle
            cx="10.8"
            cy="10.8"
            r="6.8"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="m16 16 4.2 4.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        <input
          id="gallery-search"
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          placeholder="Sök bland kategorier och album..."
          className="min-w-0 flex-1 bg-transparent text-[var(--coffee-text)] outline-none placeholder:text-gray-500"
        />

        {/* Eget kryss för att rensa sökningen */}
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(true);
            }}
            aria-label="Rensa sökning"
            className="shrink-0 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="#6B2635"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Resultatpanel */}
      {isOpen && hasQuery && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-[var(--border-color)] bg-white p-4 text-[var(--coffee-text)] shadow-xl">

          {loading && (
            <p className="mb-3 text-sm text-[var(--coffee-text)]">
              Söker...
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Kategorier */}
          {!error && results.categories.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-semibold text-[var(--wine-red)]">
                Kategorier
              </h2>

              {results.categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/gallery/${category.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-[var(--coffee-text)] hover:bg-[var(--coffee-background)]"
                >
                  <span className="font-medium">
                    {category.name}
                  </span>

                  <span className="ml-2 text-sm text-[var(--coffee-text)]">
                    Kategori
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Privata kategorier */}
          {!error && results.privateCategories.length > 0 && (
            <div className="mt-4 space-y-2">
              <h2 className="font-semibold text-[var(--wine-red)]">
                Privata kategorier
              </h2>

              {results.privateCategories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/private/${category.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-[var(--coffee-text)] hover:bg-[var(--coffee-background)]"
                >
                  <span className="font-medium">{category.name}</span>

                  <span className="ml-2 text-sm text-[var(--coffee-text)]">
                    Privat kategori
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Album */}
          {!error && results.albums.length > 0 && (
            <div className="mt-4 space-y-2">
              <h2 className="font-semibold text-[var(--wine-red)]">
                Album
              </h2>

              {results.albums.map((album) => (
                <Link
                  key={`${album.categorySlug}-${album.slug}`}
                  href={`/gallery/${album.categorySlug}/${album.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 rounded-lg p-3 text-[var(--coffee-text)] hover:bg-[var(--coffee-background)]"
                >
                  {album.covers[0] && (
                    <img
                      src={getThumbnailUrl(album.covers[0].thumbnail)}
                      alt=""
                      className="h-16 w-20 shrink-0 rounded-md object-cover"
                    />
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {album.name}
                    </span>

                    <span className="block text-sm text-[var(--coffee-text)]">
                      {album.categoryName} · {album.imageCount} bilder
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Privata album */}
          {!error && results.privateAlbums.length > 0 && (
            <div className="mt-4 space-y-2">
              <h2 className="font-semibold text-[var(--wine-red)]">
                Privata album
              </h2>

              {results.privateAlbums.map((album) => {

                return (
                  <Link
                    key={`${album.categorySlug}-${album.slug}`}
                    href={`/private/${album.categorySlug}/${album.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-lg p-3 text-[var(--coffee-text)] hover:bg-[var(--coffee-background)]"
                  >
                    {album.covers[0] && (
                      <img
                        src={getThumbnailUrl(album.covers[0].thumbnail)}
                        alt=""
                        crossOrigin="use-credentials"
                        className="h-16 w-20 shrink-0 rounded-md object-cover"
                      />
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        {album.name}
                      </span>

                      <span className="block text-sm text-[var(--coffee-text)]">
                        {album.categoryName} · {album.imageCount} bilder
                      </span>

                      <span className="block text-xs text-[var(--wine-red)]">
                        Privat album
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Inga resultat */}
          {!loading && !error && !hasResults && (
            <p className="text-sm text-[var(--coffee-text)]">
              Inga kategorier eller album hittades.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
