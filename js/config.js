// Ubah data pasangan di sini. Jalur media dihitung dari index.html.
export const CONFIG = {
  namaKamar: "Ruang Kita",
  get namaMaskot() { return this.namaCowok + " & " + this.namaCewek; },
  namaCowok: "Diky",
  namaCewek: "Ndut", // Vika
  tanggalJadian: "2026-01-01", // PLACEHOLDER. Ganti dengan tanggal asli (YYYY-MM-DD).
  get tanggalJadianContoh() {
    return this.tanggalJadian === "2026-01-01"; // Ganti dengan false bila contoh ini memang tanggal asli.
  },
  linkEksternal: [], // Contoh [{ nama: "Album", url: "https://example.org/" }]
  gasEndpoint: "", // Kosong untuk mengatur URL /exec di Surat > Curhat pada perangkat pribadi. Jangan taruh kunci di sini.
  pesanAdminHarian: "Jangan lupa minum air dan istirahat sebentar, ya.",
  fotoBonk: "", // Opsional, misalnya "assets/photos/diky.webp". Kosong memakai kartun.
  fotoKenangan: [
    // { src: "assets/photos/kenangan-01.jpg", caption: "Tulis cerita foto di sini" },
  ],
  // Kunci YYYY-MM mengikuti bulan hari jadi. Foto baru tampil setelah bingkainya terbuka.
  fotoBulanan: {
    // "2026-02": { src: "assets/photos/februari.jpg", caption: "Tulis cerita bulan ini" },
  },
  // Hadiah satu kali per kode di simpanan lokal. Kode ini dapat dilihat di kode sumber.
  redeemCodes: {
    ESKOPI: {
      title: "Istirahat sebentar, yuk",
      message: "Kopi dan camilan buat kita. Sambil nunggu esnya mencair, ceritain satu hal yang bikin kamu senyum hari ini.",
      coins: 60, stars: 0, tickets: 0,
    },
    BULANBARU: {
      title: "Satu halaman baru",
      message: "Bulan ini kita cari satu tempat buat jalan sore, ya. Sisakan satu foto untuk bingkai kita.",
      coins: 25, stars: 1, tickets: 1,
    },
    SPECIALNDUT: {
      title: "Untuk Ndut",
      message: "Hari biasa pun jadi seru kalau kita bareng. Pilih sesuatu yang kamu suka buat kamar kita, ya. Salam sayang dari Diky.",
      coins: 100, stars: 2, tickets: 1,
    },
  },
  voiceNotes: [
    // { src: "assets/audio/pesan-01.mp3", caption: "Judul pesan suara" },
  ],
};
