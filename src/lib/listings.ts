import { supabase, type DbListing } from './supabase';
import { unpackDescriptionAndSpecs, type Product } from './types';

const LEGACY_CATEGORIES = new Set([
  'jobs',
  'mobiles',
  'laptops',
  'electronics',
  'home',
  'furniture',
  'clothing',
  'other',
]);

const CAT_MARKER_REGEX = /\n?---TAMARKA_CAT:([a-z]+)---\n?/g;

export function dbToListing(row: DbListing): Product {
  let rawDesc = row.description || '';
  let realCategory = row.category;

  const match = /\n?---TAMARKA_CAT:([a-z]+)---/.exec(rawDesc);
  if (match && match[1]) {
    realCategory = match[1];
    rawDesc = rawDesc.replace(CAT_MARKER_REGEX, '');
  }

  const { description, specs } = unpackDescriptionAndSpecs(rawDesc);
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description,
    price: Number(row.price),
    category: (row.condition === 'آماده به کار' || row.condition === 'نیازمند کارگر' ? 'jobs' : realCategory) as Product['category'],
    city: row.city,
    sellerName: row.seller_name,
    phone: row.phone,
    whatsapp: row.whatsapp,
    featured: row.is_featured,
    createdAt: row.created_at,
    views: 0,
    accent: 'from-pine-400 to-pine-700',
    emoji: row.emoji || '📦',
    condition: row.condition,
    photoUrls: row.photo_urls && row.photo_urls.length > 0 ? row.photo_urls : undefined,
    specs,
  };
}

export async function fetchListings(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
        .not('title', 'like', '__TAMARKA_SYNC__:%')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as DbListing[]).map(dbToListing);
}

async function compressListingImage(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(blob || file),
          'image/jpeg',
          0.75
        );
      };
      img.onerror = () => resolve(file);
      img.src = reader.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

export async function uploadListingPhoto(file: File, userId: string): Promise<string> {
  const compressed = await compressListingImage(file);
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage
    .from('listing-photos')
    .upload(path, compressed, {
      contentType: 'image/jpeg',
      cacheControl: '3600',
      upsert: false,
    });
  if (error) throw error;
  const { data } = supabase.storage.from('listing-photos').getPublicUrl(path);
  return data.publicUrl;
}
export async function insertListing(values: {
  user_id?: string;
  title: string;
  description: string;
  price: number;
  category: string;
  city: string;
  condition: string;
  photo_urls: string[];
  emoji: string;
  seller_name: string;
  phone: string;
  whatsapp: string;
}): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const userId = values.user_id || user?.id;

  const chosenCat = values.category || 'other';
  const isLegacy = LEGACY_CATEGORIES.has(chosenCat);
  const dbCategory = isLegacy ? chosenCat : 'other';
  const dbDescription = isLegacy
    ? values.description
    : `${values.description}\n---TAMARKA_CAT:${chosenCat}---`;

  const { error } = await supabase.from('listings').insert({
    ...values,
    user_id: userId,
    category: dbCategory,
    description: dbDescription,
    city: values.city || 'kabul',
  });
  if (error) throw error;
}

export async function updateListing(
  id: string,
  values: Partial<{
    title: string;
    description: string;
    price: number;
    category: string;
    city: string;
    condition: string;
    emoji: string;
    phone: string;
    whatsapp: string;
  }>,
): Promise<void> {
  const payload: Record<string, unknown> = { ...values, updated_at: new Date().toISOString() };
  if (values.category && !LEGACY_CATEGORIES.has(values.category)) {
    payload.category = 'other';
    if (typeof values.description === 'string') {
      payload.description = `${values.description}\n---TAMARKA_CAT:${values.category}---`;
    }
  }
  const { error } = await supabase
    .from('listings')
    .update(payload)
    .eq('id', id);
  if (error) throw error;
}

export async function deleteListing(id: string): Promise<void> {
  const { error } = await supabase.from('listings').delete().eq('id', id);
  if (error) throw error;
}

