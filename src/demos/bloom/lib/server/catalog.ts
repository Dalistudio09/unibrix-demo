import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isAdminId } from "@/demos/bloom/lib/admin-config";
import type { CategorySlug, Product } from "@/demos/bloom/lib/types";

type ProductRow = {
  id: number;
  name: string;
  category: CategorySlug;
  price: number;
  description: string;
  stock: number;
  image_url: string;
  is_active: boolean;
  is_popular: boolean;
};

function mapProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    price: Number(row.price),
    description: row.description,
    stock: Number(row.stock),
    imageUrl: row.image_url,
    isActive: Boolean(row.is_active),
    isPopular: Boolean(row.is_popular),
  };
}

export const listProducts = createServerFn({ method: "GET" })
  .validator(z.object({ includeHidden: z.boolean().optional() }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const includeHidden = data.includeHidden ?? false;
    const rows = includeHidden
      ? await sql<ProductRow>`
          select id, name, category, price, description, stock, image_url, is_active, is_popular
          from bloom_products
          order by sort_order, id
        `
      : await sql<ProductRow>`
          select id, name, category, price, description, stock, image_url, is_active, is_popular
          from bloom_products
          where is_active = true
          order by sort_order, id
        `;
    return rows.map(mapProduct);
  });

export const getProduct = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.number(), includeHidden: z.boolean().optional() }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<ProductRow>`
      select id, name, category, price, description, stock, image_url, is_active, is_popular
      from bloom_products
      where id = ${data.id}
    `;
    const product = rows[0] ? mapProduct(rows[0]) : null;
    if (!product) return null;
    if (!data.includeHidden && !product.isActive) return null;
    return product;
  });

const productInput = z.object({
  adminUserId: z.string(),
  name: z.string().min(1),
  category: z.enum(["bouquets", "baskets", "sets", "toys"]),
  price: z.number().int().positive(),
  description: z.string().min(1),
  stock: z.number().int().min(0),
  imageUrl: z.string().min(1),
  isActive: z.boolean(),
  isPopular: z.boolean(),
});

export const createProduct = createServerFn({ method: "POST" })
  .validator(productInput)
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const rows = await sql<ProductRow>`
      insert into bloom_products (name, category, price, description, stock, image_url, is_active, is_popular, sort_order)
      values (
        ${data.name}, ${data.category}, ${data.price}, ${data.description},
        ${data.stock}, ${data.imageUrl}, ${data.isActive}, ${data.isPopular}, 100
      )
      returning id, name, category, price, description, stock, image_url, is_active, is_popular
    `;
    return mapProduct(rows[0]);
  });

export const updateProduct = createServerFn({ method: "POST" })
  .validator(productInput.extend({ id: z.number() }))
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const rows = await sql<ProductRow>`
      update bloom_products
      set name = ${data.name},
          category = ${data.category},
          price = ${data.price},
          description = ${data.description},
          stock = ${data.stock},
          image_url = ${data.imageUrl},
          is_active = ${data.isActive},
          is_popular = ${data.isPopular}
      where id = ${data.id}
      returning id, name, category, price, description, stock, image_url, is_active, is_popular
    `;
    if (!rows[0]) throw new Error("Товар не найден");
    return mapProduct(rows[0]);
  });

export const toggleProductActive = createServerFn({ method: "POST" })
  .validator(z.object({ adminUserId: z.string(), id: z.number(), isActive: z.boolean() }))
  .handler(async ({ data }) => {
    if (!isAdminId(data.adminUserId)) throw new Error("Нет доступа");
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      update bloom_products set is_active = ${data.isActive} where id = ${data.id} returning id
    `;
    if (!rows[0]) throw new Error("Товар не найден");
    return { ok: true };
  });
