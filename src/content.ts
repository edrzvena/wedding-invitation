/**
 * Single source of truth for every piece of invitation copy and event data.
 * Everything marked PLACEHOLDER must be replaced with the real details before launch.
 */

export interface Person {
  fullName: string;
  nickname: string;
  /** e.g. "Putra kedua dari" */
  relation: string;
  father: string;
  mother: string;
  instagram?: string;
  photo: string;
}

export interface EventInfo {
  id: "akad" | "resepsi";
  title: string;
  /** ISO 8601 with timezone offset, e.g. 2027-05-15T08:00:00+07:00 */
  start: string;
  end: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

export const content = {
  meta: {
    title: "The Wedding of Raka & Nadia", // PLACEHOLDER
    description: "Dengan penuh syukur, kami mengundang Anda untuk hadir di hari bahagia kami.",
    timezoneLabel: "WIB",
  },

  // PLACEHOLDER: replace with the real couple.
  groom: {
    fullName: "Raka Pradipta, S.T.",
    nickname: "Raka",
    relation: "Putra pertama dari",
    father: "Bapak Hendra Pradipta",
    mother: "Ibu Ratna Sari",
    instagram: "raka.pradipta",
    photo: "/images/groom.webp",
  } satisfies Person,

  bride: {
    fullName: "Nadia Kirana, S.Ds.",
    nickname: "Nadia",
    relation: "Putri kedua dari",
    father: "Bapak Arief Kurniawan",
    mother: "Ibu Maya Lestari",
    instagram: "nadiakirana",
    photo: "/images/bride.webp",
  } satisfies Person,

  greeting: {
    fallbackGuest: "Bapak/Ibu/Saudara/i",
    salutation: "Kepada Yth.",
    openButton: "Buka Undangan",
  },

  // PLACEHOLDER: opening verse or quote.
  quote: {
    text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    source: "QS. Ar-Rum: 21",
  },

  // PLACEHOLDER: dates, venues and map links.
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      start: "2027-05-15T08:00:00+07:00",
      end: "2027-05-15T10:00:00+07:00",
      venue: "Masjid Raya Bintaro Jaya",
      address: "Jl. Bintaro Utama 3A, Pondok Aren, Tangerang Selatan",
      mapsUrl: "https://maps.google.com/?q=Masjid+Raya+Bintaro+Jaya",
    },
    {
      id: "resepsi",
      title: "Resepsi",
      start: "2027-05-15T11:00:00+07:00",
      end: "2027-05-15T14:00:00+07:00",
      venue: "The Gallery, Bintaro",
      address: "Jl. Boulevard Bintaro Jaya, Tangerang Selatan",
      mapsUrl: "https://maps.google.com/?q=Bintaro+Jaya",
    },
  ] satisfies EventInfo[],

  hero: {
    photo: "/images/hero.webp",
  },

  // PLACEHOLDER: 6–12 WebP images.
  gallery: [] as { src: string; alt: string }[],

  music: {
    src: "/audio/song.mp3", // PLACEHOLDER: ≤ 3 MB
    title: "",
  },
};

export type Content = typeof content;
