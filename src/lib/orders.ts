import { supabase } from './supabase';

export interface CheckoutItem {
  listingId: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface SellerOrderItem {
  id: string;
  listing_id: string | null;
  title: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface SellerOrder {
  id: string;
  buyer_user_id: string;
  seller_user_id: string;
  buyer_name: string;
  buyer_phone: string;
  seller_name: string;
  delivery_city: string;
  delivery_address: string;
  buyer_city?: string;
  buyer_address?: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  total_amount?: number;
  status: OrderStatus;
  payment_status: string;
  created_at: string;
  order_items: SellerOrderItem[];
}

export interface OrderSyncState {
  status?: string;
  payment_status?: string;
  delivery_fee?: number;
  updated_at?: number;
}

export const SYNC_TITLE_PREFIX = '__TAMARKA_SYNC__:';

export async function saveOrderSyncState(
  orderId: string,
  patch: OrderSyncState,
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const syncTitle = `${SYNC_TITLE_PREFIX}${orderId}`;
  const { data: existingRows } = await supabase
    .from('listings')
    .select('id, description, created_at')
    .eq('title', syncTitle)
    .order('created_at', { ascending: false });

  let merged: OrderSyncState = { ...patch, updated_at: Date.now() };
  if (existingRows && existingRows.length > 0) {
    try {
      const prev = JSON.parse(existingRows[0].description || '{}') as OrderSyncState;
      merged = { ...prev, ...patch, updated_at: Date.now() };
    } catch {
      // ignore parse error
    }
  }

  const { error } = await supabase.from('listings').insert({
    user_id: user.id,
    title: syncTitle,
    description: JSON.stringify(merged),
    price: 0,
    category: 'other',
    city: 'kabul',
    condition: 'sync',
    photo_urls: [],
    emoji: '🔒',
    seller_name: 'system',
    phone: '0000000000',
    whatsapp: '',
  });

  if (error) throw error;
}

export async function fetchAllOrderSyncStates(): Promise<Record<string, OrderSyncState>> {
  const { data, error } = await supabase
    .from('listings')
    .select('title, description, created_at')
    .like('title', `${SYNC_TITLE_PREFIX}%`)
    .order('created_at', { ascending: false });

  if (error || !data) return {};

  const map: Record<string, OrderSyncState> = {};
  for (const row of data) {
    const orderId = String(row.title || '').replace(SYNC_TITLE_PREFIX, '').trim();
    if (!orderId || map[orderId]) continue;
    try {
      map[orderId] = JSON.parse(row.description || '{}') as OrderSyncState;
    } catch {
      // ignore invalid json
    }
  }
  return map;
}

export async function createOrdersFromCart(
  items: CheckoutItem[],
  buyerName: string,
  buyerPhone: string,
  deliveryCity: string,
  deliveryAddress: string,
): Promise<string[]> {
  const formattedItems = items.map((item) => ({
    listing_id: item.listingId,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase.rpc('create_orders_from_items', {
    p_items: formattedItems,
    p_buyer_name: buyerName,
    p_buyer_phone: buyerPhone,
    p_delivery_city: deliveryCity,
    p_delivery_address: deliveryAddress,
  });

  if (error) throw error;
  if (!Array.isArray(data) || data.some((id: unknown) => typeof id !== 'string')) {
    throw new Error('Invalid order response');
  }
  return data as string[];
}

export async function fetchSellerOrders(): Promise<SellerOrder[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const [{ data, error }, syncMap] = await Promise.all([
    supabase
      .from('orders')
      .select(
        `
        id,
        buyer_user_id,
        seller_user_id,
        buyer_name,
        buyer_phone,
        seller_name,
        delivery_city,
        delivery_address,
        subtotal,
        delivery_fee,
        total,
        status,
        payment_status,
        created_at,
        order_items (
          id,
          listing_id,
          title,
          unit_price,
          quantity,
          line_total
        )
      `,
      )
      .eq('seller_user_id', user.id)
      .order('created_at', { ascending: false }),
    fetchAllOrderSyncStates(),
  ]);

  if (error) throw error;

  return ((data ?? []) as unknown as SellerOrder[]).map((order) => {
    const sync = syncMap[order.id];
    const mergedStatus = (sync?.status as OrderStatus) || order.status;
    const mergedPaymentStatus = sync?.payment_status ?? order.payment_status;
    const mergedFee = sync?.delivery_fee !== undefined ? sync.delivery_fee : order.delivery_fee;

    return {
      ...order,
      status: mergedStatus,
      payment_status: mergedPaymentStatus,
      delivery_fee: mergedFee,
      buyer_city: order.delivery_city,
      buyer_address: order.delivery_address,
      total_amount: order.total,
    };
  });
}

export async function updateSellerOrderStatus(
  orderId: string,
  status: Exclude<OrderStatus, 'refunded'>,
): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId);

  if (error) throw error;
}

export async function updateOrderDeliveryFee(
  orderId: string,
  fee: number,
): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ delivery_fee: fee })
    .eq('id', orderId);

  if (error) throw error;
}


