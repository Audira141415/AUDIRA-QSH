export interface FeaturedAyahShortcut {
  ayah: number;
  title: string;
}

export const FEATURED_AYAHS_BY_SURAH: Record<number, FeaturedAyahShortcut[]> = {
  2: [
    { ayah: 153, title: "Sabar & Sholat" },
    { ayah: 183, title: "Kewajiban Puasa" },
    { ayah: 201, title: "Doa Sapu Jagat" },
    { ayah: 255, title: "Ayat Kursi" },
    { ayah: 285, title: "Penutup Al-Baqarah" },
    { ayah: 286, title: "Kelapangan Beban" },
  ],
  3: [
    { ayah: 26, title: "Pemilik Kerajaan" },
    { ayah: 139, title: "Jangan Lemah Hati" },
    { ayah: 190, title: "Tanda Kebesaran Allah" },
  ],
  13: [{ ayah: 28, title: "Ketenangan Hati" }],
  18: [
    { ayah: 1, title: "Pembuka Al-Kahfi" },
    { ayah: 10, title: "Doa Pemuda Kahfi" },
    { ayah: 101, title: "Penutup Al-Kahfi" },
  ],
  36: [
    { ayah: 58, title: "Salam Penyejuk" },
    { ayah: 82, title: "Kun Fayakun" },
  ],
  55: [{ ayah: 13, title: "Nikmat Mana Lagi" }],
  67: [{ ayah: 1, title: "Keagungan Al-Mulk" }],
};
