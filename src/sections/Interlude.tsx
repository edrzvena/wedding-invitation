import { content } from "../content";
import { Picture } from "../components/Picture";
import { images } from "../lib/images";

/** One photo across the full width with nothing on it: a pause before the closing, like a magazine spread. */
export function Interlude() {
  const photo = images.interlude;
  if (!photo) return null;

  return (
    <Picture
      image={photo}
      alt={`Foto ${content.groom.nickname} dan ${content.bride.nickname}`}
      sizes="100vw"
      className="block h-[72svh] min-h-[420px] w-full object-cover lg:h-[88svh]"
      style={{ objectPosition: content.interlude.focus }}
    />
  );
}
