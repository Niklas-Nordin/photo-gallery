export type GalleryImage = {
  name: string;
  thumbnail: string;
  large: string;
};

export type GalleryCover = {
  name: string;
  thumbnail: string;
};

export type Album = {
  name: string;
  slug: string;
  folder: string;
  imageCount?: number;
  timestamp?: number;
  images?: GalleryImage[];
  covers?: GalleryCover[];
};

export type Category = {
  name: string;
  slug: string;
  albumCount?: number;
  albums?: Album[];
  covers?: GalleryCover[];
};

type CoverCollageProps = {
  covers?: GalleryCover[];
  alt: string;
  privateGallery?: boolean;
};