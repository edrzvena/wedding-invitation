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

export interface StoryMoment {
  /** Free text, e.g. "Maret 2019" */
  date: string;
  title: string;
  text: string;
}

export interface GiftAccount {
  /** Bank or e-wallet name, e.g. "BCA", "GoPay" */
  provider: string;
  /** Account or phone number exactly as it should be copied. */
  number: string;
  holder: string;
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

  // PLACEHOLDER: 3–5 moments. Photos: assets/photos/story/1.jpg, 2.jpg, … (same order).
  story: {
    enabled: true,
    label: "Cerita Kami",
    title: "Sebelum hari ini",
    items: [
      {
        date: "Maret 2019",
        title: "Pertama bertemu",
        text: "Sebuah kelas desain di kampus mempertemukan kami. Tidak ada yang menyangka obrolan singkat soal tugas akan berlanjut sejauh ini.",
      },
      {
        date: "Agustus 2021",
        title: "Memutuskan bersama",
        text: "Setelah dua tahun berteman, kami sepakat untuk melangkah lebih jauh dan saling menguatkan.",
      },
      {
        date: "Desember 2025",
        title: "Lamaran",
        text: "Di hadapan kedua keluarga, kami mengikat janji untuk melanjutkan perjalanan ini ke jenjang pernikahan.",
      },
    ] satisfies StoryMoment[] as StoryMoment[],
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
     * true = visitors without a personal link can RSVP with a typed name.
     * false = only guests opening their personal link can RSVP (shows unregisteredNotice instead).
     */
    allowUnregistered: true,
    unregisteredNotice:
      "Konfirmasi kehadiran hanya dapat diisi melalui link undangan personal yang kami kirimkan.",
  },

  wishes: {
    label: "Ucapan",
    title: "Doa & ucapan",
    empty: "Belum ada ucapan. Jadilah yang pertama mengirim doa untuk kami.",
  },

  // PLACEHOLDER: real account numbers. Set enabled: false to hide the section.
  gifts: {
    enabled: true,
    label: "Tanda Kasih",
    title: "Amplop digital",
    intro:
      "Doa restu Anda adalah hadiah terindah bagi kami. Namun apabila ingin memberikan tanda kasih, Anda dapat mengirimkannya melalui:",
    accounts: [
      { provider: "BCA", number: "1234567890", holder: "Raka Pradipta" },
      { provider: "Mandiri", number: "1370012345678", holder: "Nadia Kirana" },
      { provider: "GoPay", number: "081234567890", holder: "Nadia Kirana" },
    ] satisfies GiftAccount[] as GiftAccount[],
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
