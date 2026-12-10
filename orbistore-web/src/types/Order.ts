export interface OrderInput {
  items: { product: string; quantity: number }[];
}

export interface Order {
  _id: string;
  items: { productId: string; product?: string; quantity: number; priceMinor: number; name?: string }[];
  totalMinor: number;
  currency: string;
  paymentStatus: "pending" | "paid" | "failed" | "canceled" | "canceling" | "refunded";
  paymentIntentId?: string | null;
}

export interface PaymentIntentResponse {
  clientSecret: string;
  paymentIntentId: string;
}
