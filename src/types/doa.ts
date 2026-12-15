export interface DoaItem {
  id: number;
  grup: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  tag: string[];
}

export interface EQuranDoaResponse {
  status: string;
  total: number;
  data: DoaItem[];
}
