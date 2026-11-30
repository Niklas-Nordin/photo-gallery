import type { GalleryImage } from "@/types/gallery";

type ImageCardProps = {
  image: GalleryImage;
  privateGallery?: boolean;
  onClick: () => void;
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

export default function ImageCard({ image, privateGallery = false, onClick }: ImageCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open image ${image.name}`}
      className="group block w-full overflow-hidden rounded-lg cursor-pointer"
    >
      <img
        src={getImageUrl(image.thumbnail, privateGallery)}
        alt={image.name}
        crossOrigin={privateGallery ? "use-credentials" : undefined}
        loading="lazy"
        className="aspect-square h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </button>
  );
}