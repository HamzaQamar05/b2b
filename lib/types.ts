export type Business = { id: string; name: string; slug: string; address: string | null; rating: number | null; promo_title: string | null; promo_subtitle: string | null; };
export type QueueEntry = { id: string; business_id: string; customer_name: string; phone: string; party_size: number; notes: string | null; status: 'waiting' | 'ready' | 'seated' | 'cancelled'; created_at: string; };
export type Booking = { id: string; business_id: string; customer_name: string; phone: string; service_name: string; booking_time: string; status: 'pending' | 'confirmed' | 'cancelled'; created_at: string; };
export type Review = { id: string; business_id: string; customer_name: string | null; rating: number; review_type: 'google' | 'private'; message: string | null; created_at: string; };
export type Feedback = { id: string; business_id: string; tag: 'positive' | 'concern'; message: string; created_at: string; };
export type Resource = { id: string; business_id: string; label: string; kind: string; status: 'available' | 'occupied' | 'reserved'; updated_at: string; };
