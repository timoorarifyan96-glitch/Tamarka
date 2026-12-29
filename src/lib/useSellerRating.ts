import { useCallback, useEffect, useState } from 'react';
import { supabase, type DbProfile } from './supabase';
import {
  fetchSellerRating,
  fetchSellerReviews,
  type SellerReview,
} from './reviews';

export interface SellerRatingData {
  profile: DbProfile | null;
  average: number;
  count: number;
  reviews: SellerReview[];
  loading: boolean;
  refresh: () => void;
}

/** Loads a seller's profile + reviews by seller display name (listings store the name). */
export function useSellerRating(sellerName: string): SellerRatingData {
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const findProfile = async () => {
      // resolve seller display name -> account profile
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('seller_name', sellerName)
        .limit(1)
        .maybeSingle();

      const prof = (data as DbProfile | null) ?? null;
      if (cancelled) return;
      setProfile(prof);

      if (!prof) {
        setAverage(0);
        setCount(0);
        setReviews([]);
        setLoading(false);
        return;
      }

      const [summary, allReviews] = await Promise.all([
        fetchSellerRating(prof.user_id),
        fetchSellerReviews(prof.user_id),
      ]);
      if (cancelled) return;
      setAverage(summary.average);
      setCount(summary.count);
      setReviews(allReviews);
      setLoading(false);
    };

    void findProfile();
    return () => {
      cancelled = true;
    };
  }, [sellerName, tick]);

  return { profile, average, count, reviews, loading, refresh };
}

/** Lightweight rating summary for a single seller name (cards/detail). */
export function useSellerRatingSummary(sellerName: string) {
  const { average, count, loading } = useSellerRating(sellerName);
  return { average, count, loading };
}
