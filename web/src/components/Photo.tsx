import Image from 'next/image';
import type { Photo as PhotoData } from '@/api/types';

type Props = {
  photo: PhotoData;
  /** next/image `sizes`, e.g. "(min-width: 768px) 480px, 100vw". */
  sizes: string;
  /** Sets the box, including its aspect ratio (e.g. "aspect-[16/10]"). */
  className?: string;
  /** The page's main image: preloaded and fetched first. */
  priority?: boolean;
  loading?: 'lazy' | 'eager';
};

export function Photo({ photo, sizes, className = '', priority, loading }: Props) {
  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      <Image
        src={photo.url}
        alt={photo.alt.en}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : loading}
        className="object-cover"
      />
    </div>
  );
}
