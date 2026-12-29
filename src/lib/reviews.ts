import { supabase } from './supabase';

export interface SellerReview {
  id: string;
  seller_user_id: string;
  buyer_user_id: string;
  buyer_name: string | null;
  rating: number;
  comment: string;
  created_at: string;
}

export interface SellerRatingSummary {
  average: number;
  count: number;
}

/** Average rating + review count for a seller (by seller user id). */
export async function fetchSellerRating(
  sellerUserId: string
): Promise<SellerRatingSummary> {
  const { data, error } = await supabase
    .from('seller_reviews')
    .select('rating')
    .eq('seller_user_id', sellerUserId);
  if (error) throw error;
  const rows = (data as { rating: number }[]) ?? [];
  if (rows.length === 0) return { average: 0, count: 0 };
  const average = rows.reduce((s, r) => s + r.rating, 0) / rows.length;
  return { average, count: rows.length };
}

/** All reviews for a seller, newest first, with buyer display names. */
export async function fetchSellerReviews(sellerUserId: string): Promise<SellerReview[]> {
  const { data, error } = await supabase
    .from('seller_reviews')
    .select(
      `id, seller_user_id, buyer_user_id, rating, comment, created_at,
       buyer:profiles(seller_name)`
    )
    .eq('seller_user_id', sellerUserId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data as Record<string, unknown>[]) ?? []).map((row) => ({
    id: row.id as string,
    seller_user_id: row.seller_user_id as string,
    buyer_user_id: row.buyer_user_id as string,
    buyer_name:
      ((row.buyer as { seller_name: string } | null)?.seller_name) ?? null,
    rating: row.rating as number,
    comment: row.comment as string,
    created_at: row.created_at as string,
  }));
}

/** Submit (or update) a review. Returns false if the server rejected it (self-review or duplicate). */
export async function submitReview(values: {
  sellerUserId: string;
  buyerUserId: string;
  rating: number;
  comment: string;
}): Promise<boolean> {
  const { error } = await supabase.from('seller_reviews').upsert({
    seller_user_id: values.sellerUserId,
    buyer_user_id: values.buyerUserId,
    rating: values.rating,
    comment: values.comment,
  });
  return !error;
}
