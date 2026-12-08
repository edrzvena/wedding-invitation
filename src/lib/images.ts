import manifest from "../generated/images.json";

/** One optimized image produced by `npm run images`. */
export interface ImageAsset {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  /** Dominant color, shown while the image loads. */
  color: string;
  placeholder: boolean;
}

export const images = manifest as {
  hero: ImageAsset;
  groom: ImageAsset;
  bride: ImageAsset;
  gallery: ImageAsset[];
  story: ImageAsset[];
  /** Optional full-bleed photo before the closing. */
  interlude?: ImageAsset;
};
