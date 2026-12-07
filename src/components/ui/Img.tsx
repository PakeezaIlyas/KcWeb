import Image, { type ImageProps } from "next/image";

/** next/image for catalog photos; falls back to a neutral tile when a product has no image yet. */
export function Img({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src?: string | null }) {
  if (!src) return <div className="flex h-full w-full items-center justify-center bg-beige text-xs uppercase tracking-[0.2em] text-stone">No image</div>;
  return <Image src={src} alt={alt} {...rest} />;
}
