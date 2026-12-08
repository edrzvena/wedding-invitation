import type { ImgHTMLAttributes } from "react";
import type { ImageAsset } from "../lib/images";

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "width" | "height"> {
  image: ImageAsset;
  alt: string;
  sizes: string;
  /** Above-the-fold images load eagerly with high priority. */
  priority?: boolean;
}

export function Picture({ image, alt, sizes, priority = false, className = "", style, ...rest }: PictureProps) {
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // React 18 does not know fetchPriority yet; the lowercase attribute passes through to the DOM.
      {...{ fetchpriority: priority ? "high" : "auto" }}
      className={className}
      style={{ backgroundColor: image.color, ...style }}
      {...rest}
    />
  );
}
