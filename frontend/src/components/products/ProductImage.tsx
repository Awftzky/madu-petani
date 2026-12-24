import { useState, type ComponentPropsWithoutRef } from "react";

type ProductImageProps = Omit<ComponentPropsWithoutRef<"img">, "src" | "alt" | "onError"> & {
  src?: string | null;
  alt: string;
  fallbackClassName?: string;
};

function ImageRequest({ src, alt, className, fallbackClassName, ...props }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className={`grid place-items-center bg-brand-cream p-1 text-center text-xs font-medium leading-tight text-brand-muted ${className ?? ""} ${fallbackClassName ?? ""}`}>
        Foto Produk Belum Tersedia
      </span>
    );
  }

  return <img {...props} className={className} src={src} alt={alt} onError={() => setFailed(true)} />;
}

export default function ProductImage(props: ProductImageProps) {
  const src = props.src?.trim();
  return <ImageRequest key={src} {...props} src={src} />;
}
