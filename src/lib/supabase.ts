import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface DbListing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  city: string;
  condition: string;
  photo_urls: string[];
  seller_name: string;
  phone: string;
  whatsapp: string;
  emoji: string;
  is_featured: boolean;
  created_at: string;
}

export interface DbProfile {
  id: string;
  user_id: string;
  seller_name: string;
  phone: string;
  whatsapp: string;
  city: string;
}
