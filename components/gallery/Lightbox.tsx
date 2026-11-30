"use client";

import { useEffect, useState } from "react";
import type { GalleryImage } from "@/types/gallery";

type LightboxProps = {
  images: GalleryImage[];
  initialIndex: number;
  privateGallery?: boolean;
  onClose: () => void;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

function getImageUrl(path: string, privateGallery = false) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  if (privateGallery) {
    return new URL(path, API_URL).toString();
  }

  return `${API_URL}${path}`;
}

export default function Lightbox({
  images,
  initialIndex,
  privateGallery = false,
  onClose,
}: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const currentImage = images[currentIndex];

  function showPrevious() {
    setCurrentIndex((index) =>
      index === 0 ? images.length - 1 : index - 1
    );
  }

  function showNext() {
    setCurrentIndex((index) =>
      index === images.length - 1 ? 0 : index + 1
    );
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, images.length]);

  if (!currentImage) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="text-sm text-white/80">
          {currentIndex + 1} / {images.length}
        </p>

        <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="flex size-10 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
        >
        <img
            src="/close_white.svg"
            alt="Close image preview"
            className="size-5 object-contain"
        />
        </button>
      </div>

      {/* Main image */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-0 pb-4 sm:px-16"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={showPrevious}
          aria-label="Previous image"
          className="absolute left-2 z-10 rounded-full bg-white/10 p-3 text-3xl hover:bg-white/20 sm:left-5 cursor-pointer"
        >
          <img src="/previous_arrow.svg" alt="Previous image" className="size-5 object-contain -translate-x-0.5" />
        </button>

        <img
          key={currentImage.large}
          src={getImageUrl(currentImage.large, privateGallery)}
          alt={currentImage.name}
          crossOrigin={privateGallery ? "use-credentials" : undefined}
          className="max-h-full max-w-full object-contain"
        />

        <button
          type="button"
          onClick={showNext}
          aria-label="Next image"
          className="absolute right-2 z-10 rounded-full bg-white/10 p-3 text-3xl hover:bg-white/20 sm:right-5 cursor-pointer"
        >
          <img src="/next_arrow.svg" alt="Next image" className="size-5 object-contain translate-x-0.5" />
        </button>
      </div>

      {/* Thumbnail strip */}
      <div
        className="shrink-0 border-t border-white/15 px-3 py-3 sm:px-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto flex max-w-full gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image.name}-${index}`}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === currentIndex ? "true" : undefined}
              className={`h-14 w-16 shrink-0 overflow-hidden rounded border-2 sm:h-16 sm:w-20 ${
                index === currentIndex
                  ? "border-white opacity-100"
                  : "border-transparent opacity-50 hover:opacity-100"
              }`}
            >
            <img
              src={getImageUrl(image.thumbnail, privateGallery)}
              alt={`View image ${index + 1}`}
              crossOrigin={privateGallery ? "use-credentials" : undefined}
              loading="lazy"
              className="h-full w-full object-cover cursor-pointer"
            />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}