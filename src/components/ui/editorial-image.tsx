import Image from "next/image";
import type { ReactNode } from "react";
import { IMAGES, type ImageSlotKey } from "@/content/images";

interface EditorialImageProps {
  readonly slot: ImageSlotKey;
  /** Branded SVG shown until the slot has a generated image. Must fill its container. */
  readonly fallback: ReactNode;
  readonly sizes: string;
  readonly priority?: boolean;
  readonly className?: string;
}

/**
 * Fixed-aspect image frame. The box reserves its height from the slot's dimensions, so swapping
 * the fallback for a real image never shifts layout. Slot photos are AI-generated; the editorial
 * policy discloses this site-wide.
 */
export function EditorialImage({ slot, fallback, sizes, priority = false, className = "" }: EditorialImageProps) {
  const image = IMAGES[slot];
  return (
    <figure className={`relative overflow-hidden bg-stone ${className}`} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
      {image.src ? (
        <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0">{fallback}</div>
      )}
    </figure>
  );
}
