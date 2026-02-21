export interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
}

export interface Teaser {
  id: string;
  image_url: string;
}

export interface Settings {
  hero_text: string;
  sub_text: string;
  countdown_date: string;
  is_live: string;
}

export interface AppData {
  settings: Settings;
  products: Product[];
  teasers: Teaser[];
}

export interface Subscriber {
  id: string;
  email: string | null;
  whatsapp: string | null;
  created_at: string;
}
