/**
 * Single source of truth for every piece of invitation copy and event data.
 * Everything marked PLACEHOLDER must be replaced with the real details before launch.
 * Photos live in assets/photos/ and are processed with `npm run images`.
 */

export interface Person {
  /** Catholic invitations usually lead with the baptismal name, e.g. "Stefanus Adrian Wijaya, S.T." */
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
  id: "pemberkatan" | "resepsi";
  title: string;
  /** ISO 8601 with timezone offset, e.g. 2027-05-15T08:00:00+07:00 */
  start: string;
  end: string;
  venue: string;
  address: string;
  mapsUrl: string;
  /** Optional live stream (e.g. the parish YouTube channel) for guests who cannot attend. */
  livestreamUrl?: string;
}

export interface RundownItem {
  /** "11.30" */
  time: string;
  title: string;
}

export interface Swatch {
  name: string;
  /** CSS colour of the swatch. */
  color: string;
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
    title: "Pernikahan Adrian & Clara", // PLACEHOLDER
    /** Used for the page description and the WhatsApp preview (the date is prepended automatically). */
    description: "Dengan penuh syukur, kami mengundang Anda untuk hadir di hari bahagia kami.",
    timeZone: "Asia/Jakarta",
    timezoneLabel: "WIB",
  },

  // PLACEHOLDER: replace with the real couple.
  groom: {
    fullName: "Stefanus Adrian Wijaya, S.T.",
    nickname: "Adrian",
    relation: "Putra pertama dari",
    father: "Bapak Yohanes Wijaya",
    mother: "Ibu Theresia Susanti",
    instagram: "adrian.wijaya",
  } satisfies Person as Person,

  bride: {
    fullName: "Maria Clara Hartono, S.Ds.",
    nickname: "Clara",
    relation: "Putri kedua dari",
    father: "Bapak Fransiskus Hartono",
    mother: "Ibu Elisabeth Wulandari",
    instagram: "clarahartono",
  } satisfies Person as Person,

  hero: {
    /** Desktop front page: short schedule and one button down to the RSVP form. */
    cta: "Konfirmasi kehadiran",
    guestPrefix: "Untuk",
  },

  cover: {
    kicker: "Undangan pernikahan",
    salutation: "Kepada Yth.",
    fallbackGuest: "Bapak/Ibu/Saudara/i",
    note: "Mohon maaf apabila ada kesalahan penulisan nama dan gelar.",
    openButton: "Buka undangan",
  },

  // Opening verse, Alkitab Terjemahan Baru (LAI), checked word for word against alkitab.sabda.org.
  // Other verses often used: Kejadian 2:24, Pengkhotbah 4:12, Kolose 3:14. Copy any replacement
  // exactly from the TB text, and have it read over by family before sending.
  quote: {
    text: "Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.",
    source: "Matius 19:6",
  },

  couple: {
    title: "Kedua mempelai",
    intro:
      "Dengan memohon rahmat dan berkat Tuhan, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
  },

  // PLACEHOLDER: 3–5 moments. Photos: assets/photos/story/1.jpg, 2.jpg, … (same order).
  story: {
    enabled: true,
    title: "Cerita kami",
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

  /** Full-bleed photo before the closing (assets/photos/interlude.jpg). On phones it is cropped to a
   *  tall frame: move `focus` (CSS object-position) towards the couple, e.g. "70% 50%". */
  interlude: {
    focus: "72% 50%", // PLACEHOLDER: tuned for the stand-in photo
  },

  countdown: {
    title: "Menuju hari pernikahan",
    ongoing: "Acara sedang berlangsung",
    finished: "Acara telah berlangsung. Terima kasih atas doa dan kehadirannya.",
  },

  eventSection: {
    title: "Pemberkatan & resepsi",
    intro: "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.",
  },

  // PLACEHOLDER: dates, venues and map links.
  // Name the church ceremony the way the parish does on its schedule: "Pemberkatan pernikahan" fits
  // with or without a Mass; "Misa Sakramen Perkawinan" when it is celebrated within a Mass.
  events: [
    {
      id: "pemberkatan",
      title: "Pemberkatan pernikahan",
      start: "2027-05-15T08:00:00+07:00",
      end: "2027-05-15T10:00:00+07:00",
      venue: "Gereja Santo Matius Penginjil",
      address: "Bintaro Jaya, Tangerang Selatan",
      mapsUrl: "https://maps.google.com/?q=Gereja+Santo+Matius+Penginjil+Bintaro",
      livestreamUrl: "https://www.youtube.com/", // PLACEHOLDER: parish channel or live link; remove if none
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

  // PLACEHOLDER: the reception programme. Set enabled: false to hide the section.
  rundown: {
    enabled: true,
    title: "Susunan acara",
    /** Which event the programme belongs to (its date and venue are shown with it). */
    event: "resepsi" as EventInfo["id"],
    items: [
      { time: "11.00", title: "Penerimaan tamu" },
      { time: "11.30", title: "Prosesi masuk kedua mempelai" },
      { time: "11.45", title: "Sambutan keluarga" },
      { time: "12.00", title: "Doa makan dan ramah tamah" },
      { time: "13.00", title: "Foto bersama keluarga dan tamu" },
      { time: "14.00", title: "Penutup" },
    ] satisfies RundownItem[] as RundownItem[],
  },

  // PLACEHOLDER: colours and note. Set enabled: false if there is no dress code.
  dressCode: {
    enabled: true,
    title: "Dress code",
    intro: "Kami mengundang Bapak/Ibu/Saudara/i mengenakan busana formal dalam nuansa warna berikut.",
    swatches: [
      { name: "Sage", color: "#9caf88" },
      { name: "Krem", color: "#e6dcc8" },
      { name: "Abu muda", color: "#c8ccd2" },
      { name: "Biru dongker", color: "#26324a" },
    ] satisfies Swatch[] as Swatch[],
    note: "Mohon tidak mengenakan busana berwarna putih.",
  },

  gallery: {
    title: "Galeri",
    /** PLACEHOLDER: short caption per photo, in the same order as assets/photos/gallery (place, year).
     *  Leave an entry "" (or the list empty) for no caption. */
    captions: [
      "Bogor, 2025",
      "Lembang, 2024",
      "Kota Tua, 2024",
      "Sentul, 2025",
      "Anyer, 2023",
      "Danau Toba, 2024",
      "Bintaro, 2025",
    ] as string[],
  },

  rsvp: {
    title: "Konfirmasi kehadiran",
    intro: "Bantu kami mempersiapkan hari bahagia dengan mengisi konfirmasi di bawah ini.",
    /**
     * Must match CONFIG.ALLOW_UNREGISTERED_RSVP in apps-script/Code.gs.
     * true = visitors without a personal link can RSVP with a typed name.
     * false = only guests opening their personal link can RSVP (shows unregisteredNotice instead).
     */
    allowUnregistered: true,
    /** PLACEHOLDER: shown beside the form. Remove (set to "") to hide. */
    deadline: "2027-05-01T23:59:00+07:00",
    deadlineLabel: "Mohon konfirmasi sebelum",
    unregisteredNotice:
      "Konfirmasi kehadiran hanya dapat diisi melalui link undangan personal yang kami kirimkan.",
  },

  wishes: {
    title: "Ucapan & doa",
    empty: "Belum ada ucapan. Jadilah yang pertama mengirim doa untuk kami.",
  },

  // PLACEHOLDER: real account numbers. Set enabled: false to hide the section.
  gifts: {
    enabled: true,
    title: "Amplop digital",
    intro:
      "Doa restu Anda adalah hadiah terindah bagi kami. Namun apabila ingin memberikan tanda kasih, Anda dapat mengirimkannya melalui:",
    accounts: [
      { provider: "BCA", number: "1234567890", holder: "Adrian Wijaya" },
      { provider: "Mandiri", number: "1370012345678", holder: "Clara Hartono" },
      { provider: "GoPay", number: "081234567890", holder: "Clara Hartono" },
    ] satisfies GiftAccount[] as GiftAccount[],
    // PLACEHOLDER: where to send a physical gift. Set enabled: false to hide.
    shipping: {
      enabled: true,
      title: "Kirim kado",
      recipient: "Clara Hartono",
      phone: "0812 3456 7890",
      address: "Jl. Kenari Raya No. 12, Bintaro Jaya Sektor 9, Tangerang Selatan 15229",
    },
  },

  // "Bapak/Ibu/Saudara/i" in these texts is replaced by the guest's name on personal links.
  closing: {
    text: "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    signoff: "Kami yang berbahagia,",
    /** Shown under the couple's names; built from the parents in groom/bride. */
    familyPrefix: "Keluarga",
  },

  music: {
    src: "/audio/song.m4a", // AAC 96 kbps (≤ 3 MB); original lives in assets/audio/
  },
};

export type Content = typeof content;
