export type CategorySlug = "bouquets" | "baskets" | "sets" | "toys";

export type Product = {
  id: number;
  name: string;
  category: CategorySlug;
  price: number;
  description: string;
  stock: number;
  imageUrl: string;
  isActive: boolean;
  isPopular: boolean;
};

export type OrderStatus =
  | "new"
  | "in_progress"
  | "delivering"
  | "delivered"
  | "cancelled";

export type DeliveryType = "delivery" | "pickup";

export type OrderItem = {
  id: number;
  productId: number;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: number;
  userId: string;
  customerName: string;
  phone: string;
  deliveryDate: string;
  address: string;
  deliveryType: DeliveryType;
  postcardText: string;
  comment: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export const ORDER_STATUSES: { id: OrderStatus; label: string }[] = [
  { id: "new", label: "Новый" },
  { id: "in_progress", label: "В работе" },
  { id: "delivering", label: "Доставляется" },
  { id: "delivered", label: "Доставлен" },
  { id: "cancelled", label: "Отменён" },
];
