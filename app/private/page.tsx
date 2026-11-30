"use client";

import { useEffect, useState } from "react";
import type { Category } from "@/types/gallery";
import CategoryGrid from "@/components/gallery/CategoryGrid";
import PreviousPageButton from "@/components/gallery/PreviousPageButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PrivatePage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch(`${API_URL}/?action=status`, {
          credentials: "include",
        });

        const data = await response.json();
        setIsAuthenticated(data.authenticated === true);
      } catch (error) {
        console.error("Could not check authentication:", error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated !== true) return;

    async function fetchCategories() {
      setLoading(true);

      try {
        const response = await fetch(`${API_URL}/?scope=private`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Could not fetch private categories.");
        }

        const data = await response.json();
        setCategories(Array.isArray(data) ? data : data.categories ?? []);
      } catch (error) {
        console.error("Could not fetch categories:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, [isAuthenticated]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_URL}/?action=login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Incorrect password.");
        return;
      }

      setPassword("");
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Login failed:", error);
      setError("Something went wrong. Please try again.");
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch(`${API_URL}/?action=logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Could not log out.");
      }

      setIsAuthenticated(false);
      setCategories([]);
      setError("");
    } catch (error) {
      console.error("Logout failed:", error);
      setError("Could not log out. Please try again.");
    }
  }

  if (loading && isAuthenticated === null) {
    return <p className="p-6">Checking authentication...</p>;
  }

  return (
    <main className="px-6 py-10">
      <PreviousPageButton />

      {!isAuthenticated ? (
        <div className="mx-auto max-w-md">
          <h1 className="mb-6 text-3xl font-bold">Private Gallery</h1>
          <p className="mb-6 text-[var(--wine-red)]/80">
            Enter the password to access the private gallery.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              required
              className="w-full rounded-lg border border-[var(--border-color)] bg-white px-4 py-3"
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--wine-red)] px-6 py-3 font-medium text-white transition hover:opacity-90"
            >
              Log in
            </button>

            {error && (
              <p role="alert" className="text-center text-sm text-red-600">
                {error}
              </p>
            )}
          </form>
        </div>
      ) : (
        <>
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <h1 className="mb-2 text-3xl font-bold">Private Gallery</h1>
              <p className="text-[var(--wine-red)]/80">
                Choose a category to view its albums.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="shrink-0 rounded-full border border-[var(--wine-red)]/20 bg-[var(--wine-red)] px-4 py-2 text-sm text-white transition hover:bg-[var(--wine-red)]/80"
            >
              Log out
            </button>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <CategoryGrid
              categories={categories}
              hrefPrefix="/private"
              privateGallery
            />
          )}
        </>
      )}
    </main>
  );
}