import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isAdminId } from "@/demos/bloom/lib/admin-config";
import { notifyAdminsNewOrder } from "@/demos/bloom/lib/server/telegram-notify";
import type { DeliveryType, Order, OrderItem, OrderStatus } from "@/demos/bloom/lib/types";

type OrderRow = {
  id: number;
  user_id: string;
  customer_name: string;
  phone: string;
  delivery_date: string;
  address: string;
  delivery_type: DeliveryType;
  postcard_text: string;
  comment: string;
  total: number;
  status: OrderStatus;
  created_at: string;
};

type ItemRow = {
  id: number;
  order_id: number;
  product_id: number;
  name: string;
  price: number;
  qty: number;
};

function mapItem(row: ItemRow): OrderItem {
  return {
    id: Number(row.id),
    productId: Number(row.product_id),
    name: row.name,
    price: Number(row.price),
    qty: Number(row.qty),
  };
}

function mapOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: Number(row.id),
    userId: row.user_id,
    customerName: row.customer_name,
    phone: row.phone,
    deliveryDate: row.delivery_date,
    address: row.address,
    deliveryType: row.delivery_type,
    postcardText: row.postcard_text,
    comment: row.comment,
    items,
    total: Number(row.total),
    status: row.status,
    createdAt:
      typeof row.created_at === "string"
        ? row.created_at
        : new Date(row.created_at).toISOString(),
  };
}

async function attachItems(orders: OrderRow[]): Promise<Order[]> {
  if (orders.length === 0) return [];
  const sql = await getSql();
  const ids = orders.map((o) => Number(o.id)).filter((n) => Number.isFinite(n));
  if (ids.length === 0) return [];
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(", ");
  const items = await sql.query<ItemRow>(
    `select id, order_id, product_id, name, price, qty
     from bloom_order_items
     where order_id in (${placeholders})
     order by id`,
    ids,
  );
  const byOrder = new Map<number, OrderItem[]>();
  for (const item of items) {
    const oid = Number(item.order_id);
    const list = byOrder.get(oid) ?? [];
    list.push(mapItem(item));
    byOrder.set(oid, list);
  }
  return orders.map((row) => mapOrder(row, byOrder.get(Number(row.id)) ?? []));
}

export const listMyOrders = createServerFn({ method: "GET" })
  .validator(z.object({ userId: z.string() }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<OrderRow>`
      select id, user_id, customer_name, phone, delivery_date, address, delivery_type,
             postcard_text, comment, total, status, created_at
      from bloom_orders
      where user_id = ${data.userId}
      order by created_at desc
    `;
    return attachItems(rows);
  });

export const getOrder = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.number(), userId: z.string() }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<OrderRow>`
      select id, user_id, customer_name, phone, delivery_date, address, delivery_type,
             postcard_text, comment, total, status, created_at
      from bloom_orders
      where id = ${data.id}
    `;
    const row = rows[0];
    if (!row) return null;
    if (row.user_id !== data.userId && !isAdminId(data.userId)) return null;
    const [order] = await attachItems([row]);
    return order ?? null;
  });

export const listAdminOrders = createServerFn({ method: "GET" })
  .validator(
    z.object({
      adminUserId: z.string(),
      status: z
        .enum(["new", "in_progress", "delivering", "delivered", "cancelled"])
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const rows = data.status
      ? await sql<OrderRow>`
          select id, user_id, customer_name, phone, delivery_date, address, delivery_type,
                 postcard_text, comment, total, status, created_at
          from bloom_orders
          where status = ${data.status}
          order by created_at desc
        `
      : await sql<OrderRow>`
          select id, user_id, customer_name, phone, delivery_date, address, delivery_type,
                 postcard_text, comment, total, status, created_at
          from bloom_orders
          order by created_at desc
        `;
    return attachItems(rows);
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .validator(z.object({ adminUserId: z.string() }))
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const countRows = await sql<{ count: number }>`
      select count(*)::int as count from bloom_orders where status = 'new'
    `;
    const latest = await sql<OrderRow>`
      select id, user_id, customer_name, phone, delivery_date, address, delivery_type,
             postcard_text, comment, total, status, created_at
      from bloom_orders
      order by created_at desc
      limit 5
    `;
    return {
      newCount: Number(countRows[0]?.count ?? 0),
      latest: await attachItems(latest),
    };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      adminUserId: z.string(),
      id: z.number(),
      status: z.enum(["new", "in_progress", "delivering", "delivered", "cancelled"]),
    }),
  )
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      update bloom_orders set status = ${data.status} where id = ${data.id} returning id
    `;
    if (!rows[0]) throw new Error("Заказ не найден");
    return { ok: true };
  });

const checkoutItem = z.object({
  productId: z.number(),
  qty: z.number().int().positive(),
});

export const placeOrder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      userId: z.string().min(1),
      customerName: z.string().min(1),
      phone: z.string().min(6),
      deliveryDate: z.string().min(1),
      address: z.string().min(1),
      deliveryType: z.enum(["delivery", "pickup"]),
      postcardText: z.string(),
      comment: z.string(),
      items: z.array(checkoutItem).min(1),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await getSql();

    const products: {
      id: number;
      name: string;
      price: number;
      stock: number;
      is_active: boolean;
    }[] = [];
    for (const pid of data.items.map((i) => i.productId)) {
      const rows = await sql<{
        id: number;
        name: string;
        price: number;
        stock: number;
        is_active: boolean;
      }>`
        select id, name, price, stock, is_active
        from bloom_products
        where id = ${pid}
      `;
      if (rows[0]) products.push(rows[0]);
    }
    const byId = new Map(products.map((p) => [Number(p.id), p]));

    let total = 0;
    const lines: { productId: number; name: string; price: number; qty: number }[] = [];

    for (const item of data.items) {
      const product = byId.get(item.productId);
      if (!product || !product.is_active) {
        throw new Error("Некоторые товары больше недоступны");
      }
      if (Number(product.stock) < item.qty) {
        throw new Error(`Недостаточно «${product.name}» на складе`);
      }
      const price = Number(product.price);
      total += price * item.qty;
      lines.push({
        productId: item.productId,
        name: product.name,
        price,
        qty: item.qty,
      });
    }

    for (const line of lines) {
      const updated = await sql<{ id: number }>`
        update bloom_products
        set stock = stock - ${line.qty}
        where id = ${line.productId} and stock >= ${line.qty}
        returning id
      `;
      if (!updated[0]) {
        throw new Error(`Недостаточно «${line.name}» на складе`);
      }
    }

    const inserted = await sql<OrderRow>`
      insert into bloom_orders (
        user_id, customer_name, phone, delivery_date, address, delivery_type,
        postcard_text, comment, total, status
      ) values (
        ${data.userId}, ${data.customerName}, ${data.phone}, ${data.deliveryDate},
        ${data.address}, ${data.deliveryType}, ${data.postcardText}, ${data.comment},
        ${total}, 'new'
      )
      returning id, user_id, customer_name, phone, delivery_date, address, delivery_type,
                postcard_text, comment, total, status, created_at
    `;
    const orderRow = inserted[0];
    if (!orderRow) throw new Error("Не удалось создать заказ");

    for (const line of lines) {
      await sql`
        insert into bloom_order_items (order_id, product_id, name, price, qty)
        values (${orderRow.id}, ${line.productId}, ${line.name}, ${line.price}, ${line.qty})
      `;
    }

    const [order] = await attachItems([orderRow]);
    if (order) {
      try {
        await notifyAdminsNewOrder(order);
      } catch (err) {
        console.error("[bloom] telegram notify failed", err);
      }
    }
    return order;
  });
