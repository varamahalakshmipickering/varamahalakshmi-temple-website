// Deity photos: every image in src/assets/deities/ is picked up automatically,
// sorted by file name. The first image is the main sanctum photo.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/deities/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

function captionFromName(file: string) {
  const base = file.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ').trim();
  if (!base || /^(img|image|photo|whatsapp|screenshot|dsc)/i.test(base)) return 'Sri Mahalakshmi';
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
}

export const deityImages = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, mod]) => {
    const file = path.split('/').pop()!;
    return { src: mod.default, file, caption: captionFromName(file) };
  });

export const mainDeity = deityImages[0];
