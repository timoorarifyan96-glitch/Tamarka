import { Star, Pencil, Loader2, Check, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { submitReview } from '../lib/reviews';
import type { SellerReview } from '../lib/reviews';

const toFa = (n: number) => n.toLocaleString('fa-AF');

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(value)
              ? 'fill-amberish-400 text-amberish-400'
              : 'fill-sand-200 text-sand-200'
          }
        />
      ))}
    </span>
  );
}

/** Compact rating badge used on cards: stars + (count). */
export function RatingBadge({
  average,
  count,
}: {
  average: number;
  count: number;
}) {
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1">
      <Stars value={average} size={11} />
      <span className="text-[10px] font-bold text-ink/45">
        ({toFa(count)})
      </span>
    </span>
  );
}

const RATING_LABELS: Record<number, string> = {
  1: 'بد',
  2: 'ضعیف',
  3: 'متوسط',
  4: 'خوب',
  5: 'عالی',
};

interface ReviewSectionProps {
  sellerUserId: string;
  sellerIsViewer: boolean;
  reviews: SellerReview[];
  average: number;
  count: number;
  myReview: SellerReview | undefined;
  onRefresh: () => void;
}

export function ReviewSection({
  sellerUserId,
  sellerIsViewer,
  reviews,
  average,
  count,
  myReview,
  onRefresh,
}: ReviewSectionProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(myReview?.rating ?? 0);
  const [comment, setComment] = useState(myReview?.comment ?? '');
  const [editing, setEditing] = useState(!myReview);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // sync when reviews load async
  const effectiveMy = myReview;
  const showForm = editing || (effectiveMy === undefined && user && !sellerIsViewer);

  const submit = async () => {
    if (!user) return;
    if (rating < 1) {
      setError('لطفاً تعداد ستاره‌ها را انتخاب کنید.');
      return;
    }
    setBusy(true);
    setError('');
    const ok = await submitReview({
      sellerUserId,
      buyerUserId: user.id,
      rating,
      comment: comment.trim(),
    });
    setBusy(false);
    if (!ok) {
      setError('ثبت نظر ناموفق بود. ممکن است قبلاً نظر داده باشید.');
      return;
    }
    setDone(true);
    setEditing(false);
    onRefresh();
  };

  return (
    <div className="bg-white rounded-3xl border border-sand-200 shadow-sm p-5">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <MessageSquareText size={19} className="text-amberish-500" />
          نظرات خریداران
        </h2>
        {count > 0 && (
          <span className="flex items-center gap-2 text-sm">
            <Stars value={average} size={15} />
            <span className="font-extrabold text-ink">
              {average.toFixed(1).replace(/\.(\d)$/, '٫$1')}
            </span>
            <span className="text-xs font-bold text-ink/45">
              ({toFa(count)} نظر)
            </span>
          </span>
        )}
      </div>

      {/* my review / write form */}
      {sellerIsViewer ? (
        <p className="rounded-xl bg-sand-50 border border-sand-200 px-4 py-3 text-xs font-bold text-ink/50 text-center">
          این حساب فروشنده خود شماست و نمی‌توانید به خودتان نظر بدهید.
        </p>
      ) : !user ? (
        <p className="rounded-xl bg-sand-50 border border-sand-200 px-4 py-3 text-xs font-bold text-ink/50 text-center">
          برای ثبت نظر، وارد حساب خود شوید.
        </p>
      ) : showForm ? (
        <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4">
          <p className="text-xs font-extrabold text-ink mb-2">
            {effectiveMy ? 'ویرایش نظر شما' : 'نظر شما درباره این فروشنده'}
          </p>
          {done && !editing && (
            <p className="mb-3 rounded-lg bg-pine-50 border border-pine-100 px-3 py-2 text-[11px] font-bold text-pine-700 flex items-center gap-1.5">
              <Check size={13} />
              نظر شما ثبت شد. ممنون!
            </p>
          )}
          <div className="flex items-center gap-1.5 mb-3" dir="ltr">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                onClick={() => setRating(i)}
                aria-label={`${i} ستاره`}
                className="active:scale-90 transition"
              >
                <Star
                  size={30}
                  className={
                    i <= rating
                      ? 'fill-amberish-400 text-amberish-400'
                      : 'fill-sand-200 text-sand-200 hover:fill-amberish-200'
                  }
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="text-xs font-extrabold text-amberish-600 mr-2" dir="rtl">
                {RATING_LABELS[rating]}
              </span>
            )}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="تجربه خود از خرید با این فروشنده را بنویسید..."
            maxLength={400}
            className="w-full h-20 p-3 rounded-xl bg-white border border-sand-200 text-xs text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-pine-500/40 resize-none leading-6"
          />
          {error && <p className="mt-2 text-[11px] font-bold text-red-600">{error}</p>}
          <button
            onClick={submit}
            disabled={busy}
            className="mt-3 w-full h-11 rounded-xl bg-amberish-500 hover:bg-amberish-600 disabled:opacity-60 text-white text-sm font-extrabold active:scale-95 transition flex items-center justify-center gap-2"
          >
            {busy && <Loader2 size={16} className="animate-spin" />}
            {effectiveMy ? 'به‌روزرسانی نظر' : 'ثبت نظر'}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-pine-50 border border-pine-100 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-ink flex items-center gap-1.5">
              نظر شما
              <Stars value={effectiveMy?.rating ?? 0} size={12} />
            </p>
            {effectiveMy?.comment && (
              <p className="text-[11px] text-ink/60 mt-1 line-clamp-2">{effectiveMy.comment}</p>
            )}
          </div>
          <button
            onClick={() => {
              setRating(effectiveMy?.rating ?? 0);
              setComment(effectiveMy?.comment ?? '');
              setEditing(true);
            }}
            className="shrink-0 flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-pine-200 text-pine-700 text-[11px] font-bold hover:bg-pine-50 active:scale-95 transition"
          >
            <Pencil size={12} />
            ویرایش
          </button>
        </div>
      )}

      {/* review list */}
      {reviews.length > 0 && (
        <div className="mt-4 space-y-3">
          {reviews
            .filter((r) => r.buyer_user_id !== user?.id)
            .map((r) => (
              <div key={r.id} className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-pine-600 text-white flex items-center justify-center text-xs font-extrabold shrink-0">
                  {(r.buyer_name || 'ک').trim().charAt(0)}
                </span>
                <div className="flex-1 min-w-0 rounded-xl bg-sand-50 border border-sand-200 px-3 py-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold text-ink">
                      {r.buyer_name || 'خریدار بازارک'}
                    </span>
                    <Stars value={r.rating} size={11} />
                  </div>
                  {r.comment && (
                    <p className="text-[11px] text-ink/65 leading-6 mt-1">{r.comment}</p>
                  )}
                  <p className="text-[9px] text-ink/35 mt-1">
                    {new Date(r.created_at).toLocaleDateString('fa-AF')}
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
