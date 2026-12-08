/**
 * Single source of truth for every piece of invitation copy and event data.
 * Everything marked PLACEHOLDER must be replaced with the real details before launch.
 * Photos live in assets/photos/ and are processed with `npm run images`.
 */

export interface Person {
  fullName: string;
  nickname: string;
  /** e.g. "Putra pertama dari" */
  relation: string;
  father: string;
  mother: string;
  /** Instagram handle without @, optional. */
  instagram?: string;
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
    /** Used for the page description and the WhatsApp preview (the date is prepended automatically). */
    description: "Dengan penuh syukur, kami mengundang Anda untuk hadir di hari bahagia kami.",
    timeZone: "Asia/Jakarta",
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
  } satisfies Person as Person,

  bride: {
    fullName: "Nadia Kirana, S.Ds.",
    nickname: "Nadia",
    relation: "Putri kedua dari",
    father: "Bapak Arief Kurniawan",
    mother: "Ibu Maya Lestari",
    instagram: "nadiakirana",
  } satisfies Person as Person,

  cover: {
    eyebrow: "The Wedding of",
    salutation: "Kepada Yth.",
    fallbackGuest: "Bapak/Ibu/Saudara/i",
    note: "Mohon maaf apabila ada kesalahan penulisan nama dan gelar.",
    openButton: "Buka Undangan",
  },

  // PLACEHOLDER: opening verse or quote.
  quote: {
    text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    source: "QS. Ar-Rum: 21",
  },

  couple: {
    label: "Mempelai",
    title: "Dua nama, satu cerita",
    intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
  },

  countdown: {
    label: "Menuju Hari H",
    title: "Hitung mundur",
    ongoing: "Acara sedang berlangsung",
    finished: "Acara telah berlangsung. Terima kasih atas doa dan kehadirannya.",
  },

  eventSection: {
    label: "Acara",
    title: "Waktu & tempat",
    intro: "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.",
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
  ] satisfies EventInfo[] as EventInfo[],

  gallery: {
    label: "Galeri",
    title: "Potret kami",
  },

  rsvp: {
    label: "RSVP",
    title: "Konfirmasi kehadiran",
    intro: "Bantu kami mempersiapkan hari bahagia dengan mengisi konfirmasi di bawah ini.",
    /**
     * Must match CONFIG.ALLOW_UNREGISTERED_RSVP in apps-script/Code.gs.
     * false = only guests opening their personal link can RSVP.
     */
    allowUnregistered: false,
    unregisteredNotice:
      "Konfirmasi kehadiran hanya dapat diisi melalui link undangan personal yang kami kirimkan.",
  },

  wishes: {
    label: "Ucapan",
    title: "Doa & ucapan",
    empty: "Belum ada ucapan. Jadilah yang pertama mengirim doa untuk kami.",
  },

  closing: {
    text: "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    signoff: "Kami yang berbahagia,",
  },

  music: {
    src: "/audio/song.mp3", // PLACEHOLDER: ≤ 3 MB mp3
  },
};

export type Content = typeof content;
