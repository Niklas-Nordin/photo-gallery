
"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PrivateCategory = {
  name: string;
  slug: string;
};

export default function PrivatePage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<PrivateCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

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
      }
    }

    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated !== true) return;

    async function fetchCategories() {
      setLoadingCategories(true);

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
        setLoadingCategories(false);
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Incorrect password.");
        return;
      }

      setIsAuthenticated(true);
      setPassword("");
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
        setError("Could not log out. Please try again.");
        return;
      }

      setIsAuthenticated(false);
      setError("");
    } catch (error) {
      console.error("Logout failed:", error);
      setError("Something went wrong. Please try again.");
    }
  }

  if (isAuthenticated === null) {
    return <p>Checking authentication...</p>;
  }


  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-[#bbb5b2]/40">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif text-[#3D3029] mb-3">
            Private Gallery
          </h1>

          <p className="text-[#3D3029]/70">
            {isAuthenticated
              ? "Welcome to your private gallery."
              : "Enter the password to access the private gallery."}
          </p>
        </div>

        {isAuthenticated ? (
          <div className="space-y-6">

            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg bg-[#6B2635] px-6 py-3 text-white font-medium transition hover:bg-[#521c29]"
            >
              Log out
            </button>

            <div>
              <h2 className="mb-4 text-2xl font-serif text-[#3D3029]">
                Categories
              </h2>

              {loadingCategories ? (
                <p>Loading categories...</p>
              ) : categories.length > 0 ? (
                <ul className="space-y-2">
                  {categories.map((category) => (
                    <li key={category.slug} className="text-[#3D3029]">
                      {category.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No categories found.</p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border border-[#bbb5b2] bg-[#FFF8F5] px-4 py-3 text-[#171717] outline-none transition focus:border-[#6B2635] focus:ring-2 focus:ring-[#6B2635]/20"
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-[#6B2635] px-6 py-3 font-medium text-white transition hover:bg-[#521c29]"
            >
              Log in
            </button>

            {error && (
              <p className="text-sm text-red-600 text-center">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
