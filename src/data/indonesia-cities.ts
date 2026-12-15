export interface IndonesiaCity {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  tz: "Asia/Jakarta" | "Asia/Makassar" | "Asia/Jayapura";
}

export const INDONESIA_CITIES: IndonesiaCity[] = [
  { id: "jakarta", name: "Jakarta Pusat", province: "DKI Jakarta", lat: -6.1754, lng: 106.8272, tz: "Asia/Jakarta" },
  { id: "bogor", name: "Bogor", province: "Jawa Barat", lat: -6.5971, lng: 106.806, tz: "Asia/Jakarta" },
  { id: "depok", name: "Depok", province: "Jawa Barat", lat: -6.4025, lng: 106.7942, tz: "Asia/Jakarta" },
  { id: "tangerang", name: "Tangerang", province: "Banten", lat: -6.1702, lng: 106.6403, tz: "Asia/Jakarta" },
  { id: "bekasi", name: "Bekasi", province: "Jawa Barat", lat: -6.2383, lng: 106.9756, tz: "Asia/Jakarta" },
  { id: "bandung", name: "Bandung", province: "Jawa Barat", lat: -6.9175, lng: 107.6191, tz: "Asia/Jakarta" },
  { id: "cirebon", name: "Cirebon", province: "Jawa Barat", lat: -6.732, lng: 108.5523, tz: "Asia/Jakarta" },
  { id: "tasikmalaya", name: "Tasikmalaya", province: "Jawa Barat", lat: -7.3274, lng: 108.2207, tz: "Asia/Jakarta" },
  { id: "serang", name: "Serang", province: "Banten", lat: -6.1104, lng: 106.164, tz: "Asia/Jakarta" },
  { id: "semarang", name: "Semarang", province: "Jawa Tengah", lat: -6.9667, lng: 110.4167, tz: "Asia/Jakarta" },
  { id: "solo", name: "Surakarta (Solo)", province: "Jawa Tengah", lat: -7.5755, lng: 110.8243, tz: "Asia/Jakarta" },
  { id: "purwokerto", name: "Purwokerto", province: "Jawa Tengah", lat: -7.4243, lng: 109.2396, tz: "Asia/Jakarta" },
  { id: "pekalongan", name: "Pekalongan", province: "Jawa Tengah", lat: -6.8898, lng: 109.6746, tz: "Asia/Jakarta" },
  { id: "tegal", name: "Tegal", province: "Jawa Tengah", lat: -6.8694, lng: 109.1402, tz: "Asia/Jakarta" },
  { id: "yogyakarta", name: "Yogyakarta", province: "DI Yogyakarta", lat: -7.7956, lng: 110.3695, tz: "Asia/Jakarta" },
  { id: "surabaya", name: "Surabaya", province: "Jawa Timur", lat: -7.2575, lng: 112.7521, tz: "Asia/Jakarta" },
  { id: "malang", name: "Malang", province: "Jawa Timur", lat: -7.9666, lng: 112.6326, tz: "Asia/Jakarta" },
  { id: "sidoarjo", name: "Sidoarjo", province: "Jawa Timur", lat: -7.4478, lng: 112.7183, tz: "Asia/Jakarta" },
  { id: "kediri", name: "Kediri", province: "Jawa Timur", lat: -7.848, lng: 112.0178, tz: "Asia/Jakarta" },
  { id: "jember", name: "Jember", province: "Jawa Timur", lat: -8.1845, lng: 113.6681, tz: "Asia/Jakarta" },
  { id: "banyuwangi", name: "Banyuwangi", province: "Jawa Timur", lat: -8.2192, lng: 114.3691, tz: "Asia/Jakarta" },
  { id: "banda-aceh", name: "Banda Aceh", province: "Aceh", lat: 5.5483, lng: 95.3238, tz: "Asia/Jakarta" },
  { id: "medan", name: "Medan", province: "Sumatera Utara", lat: 3.5952, lng: 98.6722, tz: "Asia/Jakarta" },
  { id: "padang", name: "Padang", province: "Sumatera Barat", lat: -0.9471, lng: 100.4172, tz: "Asia/Jakarta" },
  { id: "pekanbaru", name: "Pekanbaru", province: "Riau", lat: 0.5071, lng: 101.4478, tz: "Asia/Jakarta" },
  { id: "batam", name: "Batam", province: "Kepulauan Riau", lat: 1.0456, lng: 104.0305, tz: "Asia/Jakarta" },
  { id: "jambi", name: "Jambi", province: "Jambi", lat: -1.6101, lng: 103.6131, tz: "Asia/Jakarta" },
  { id: "palembang", name: "Palembang", province: "Sumatera Selatan", lat: -2.9761, lng: 104.7754, tz: "Asia/Jakarta" },
  { id: "bengkulu", name: "Bengkulu", province: "Bengkulu", lat: -3.7928, lng: 102.2608, tz: "Asia/Jakarta" },
  { id: "bandar-lampung", name: "Bandar Lampung", province: "Lampung", lat: -5.4292, lng: 105.261, tz: "Asia/Jakarta" },
  { id: "pangkalpinang", name: "Pangkalpinang", province: "Bangka Belitung", lat: -2.1316, lng: 106.1169, tz: "Asia/Jakarta" },
  { id: "pontianak", name: "Pontianak", province: "Kalimantan Barat", lat: -0.0263, lng: 109.3425, tz: "Asia/Jakarta" },
  { id: "palangkaraya", name: "Palangka Raya", province: "Kalimantan Tengah", lat: -2.2136, lng: 113.9108, tz: "Asia/Jakarta" },
  { id: "banjarmasin", name: "Banjarmasin", province: "Kalimantan Selatan", lat: -3.3194, lng: 114.5908, tz: "Asia/Makassar" },
  { id: "balikpapan", name: "Balikpapan", province: "Kalimantan Timur", lat: -1.2379, lng: 116.8529, tz: "Asia/Makassar" },
  { id: "samarinda", name: "Samarinda", province: "Kalimantan Timur", lat: -0.5022, lng: 117.1536, tz: "Asia/Makassar" },
  { id: "denpasar", name: "Denpasar", province: "Bali", lat: -8.6705, lng: 115.2126, tz: "Asia/Makassar" },
  { id: "mataram", name: "Mataram", province: "Nusa Tenggara Barat", lat: -8.5833, lng: 116.1167, tz: "Asia/Makassar" },
  { id: "kupang", name: "Kupang", province: "Nusa Tenggara Timur", lat: -10.1772, lng: 123.607, tz: "Asia/Makassar" },
  { id: "makassar", name: "Makassar", province: "Sulawesi Selatan", lat: -5.1477, lng: 119.4327, tz: "Asia/Makassar" },
  { id: "palu", name: "Palu", province: "Sulawesi Tengah", lat: -0.8917, lng: 119.8707, tz: "Asia/Makassar" },
  { id: "kendari", name: "Kendari", province: "Sulawesi Tenggara", lat: -3.9985, lng: 122.5129, tz: "Asia/Makassar" },
  { id: "manado", name: "Manado", province: "Sulawesi Utara", lat: 1.4748, lng: 124.8421, tz: "Asia/Makassar" },
  { id: "gorontalo", name: "Gorontalo", province: "Gorontalo", lat: 0.5435, lng: 123.0568, tz: "Asia/Makassar" },
  { id: "ambon", name: "Ambon", province: "Maluku", lat: -3.6954, lng: 128.1814, tz: "Asia/Jayapura" },
  { id: "ternate", name: "Ternate", province: "Maluku Utara", lat: 0.7893, lng: 127.3788, tz: "Asia/Jayapura" },
  { id: "jayapura", name: "Jayapura", province: "Papua", lat: -2.5916, lng: 140.669, tz: "Asia/Jayapura" },
  { id: "sorong", name: "Sorong", province: "Papua Barat Daya", lat: -0.8762, lng: 131.2558, tz: "Asia/Jayapura" },
];
