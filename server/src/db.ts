import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  SEED_BRANCHES,
  SEED_COMBOS,
  SEED_DRINKS,
  SEED_PROMOS,
  SEED_SAMPLE_ORDERS,
} from './seedData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const DB_PATH = path.join(DATA_DIR, 'suong.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS drinks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    english_name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    original_price INTEGER,
    description TEXT NOT NULL,
    ingredients_json TEXT NOT NULL,
    image TEXT NOT NULL,
    calories INTEGER NOT NULL DEFAULT 150,
    rating REAL NOT NULL DEFAULT 4.8,
    review_count INTEGER NOT NULL DEFAULT 1,
    prep_minutes INTEGER NOT NULL DEFAULT 5,
    badges_json TEXT NOT NULL DEFAULT '[]',
    caffeine_level TEXT NOT NULL DEFAULT 'Không',
    recommended_json TEXT,
    in_stock INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS combos (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    drink_ids_json TEXT NOT NULL,
    price INTEGER NOT NULL,
    original_price INTEGER NOT NULL,
    badge TEXT NOT NULL,
    image TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS promo_codes (
    code TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL,
    value INTEGER NOT NULL,
    min_order INTEGER NOT NULL DEFAULT 0,
    max_discount INTEGER,
    active INTEGER NOT NULL DEFAULT 1,
    used_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS branches (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    district TEXT NOT NULL,
    address TEXT NOT NULL,
    hours TEXT NOT NULL,
    phone TEXT NOT NULL,
    features_json TEXT NOT NULL,
    distance_label TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL,
    delivery_method TEXT NOT NULL,
    branch_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    address TEXT NOT NULL,
    delivery_note TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER NOT NULL,
    discount INTEGER NOT NULL,
    promo_code TEXT,
    total INTEGER NOT NULL,
    estimated_minutes INTEGER NOT NULL DEFAULT 25
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    drink_id TEXT NOT NULL,
    name TEXT NOT NULL,
    image TEXT NOT NULL,
    base_price INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    customization_json TEXT NOT NULL,
    is_combo INTEGER NOT NULL DEFAULT 0,
    combo_detail TEXT
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function seedDatabaseIfEmpty(): void {
  const drinkCountRow = db.prepare('SELECT COUNT(*) AS count FROM drinks').get() as {
    count: number;
  };
  if (drinkCountRow.count > 0) return;

  const insertDrink = db.prepare(`
    INSERT INTO drinks (
      id, name, english_name, category, price, original_price, description,
      ingredients_json, image, calories, rating, review_count, prep_minutes,
      badges_json, caffeine_level, recommended_json, in_stock
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const d of SEED_DRINKS) {
    insertDrink.run(
      d.id,
      d.name,
      d.englishName,
      d.category,
      d.price,
      d.originalPrice ?? null,
      d.description,
      JSON.stringify(d.ingredients),
      d.image,
      d.calories,
      d.rating,
      d.reviewCount,
      d.prepMinutes,
      JSON.stringify(d.badges ?? []),
      d.caffeineLevel,
      d.recommendedOptions ? JSON.stringify(d.recommendedOptions) : null,
    );
  }

  const insertCombo = db.prepare(`
    INSERT INTO combos (id, name, tagline, description, drink_ids_json, price, original_price, badge, image, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const c of SEED_COMBOS) {
    insertCombo.run(
      c.id,
      c.name,
      c.tagline,
      c.description,
      JSON.stringify(c.drinkIds),
      c.price,
      c.originalPrice,
      c.badge,
      c.image,
    );
  }

  const insertPromo = db.prepare(`
    INSERT INTO promo_codes (code, title, description, type, value, min_order, max_discount, active, used_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  for (const p of SEED_PROMOS) {
    insertPromo.run(
      p.code,
      p.title,
      p.description,
      p.type,
      p.value,
      p.minOrder,
      p.maxDiscount ?? null,
      p.code === 'SUONG15' ? 1 : 0,
    );
  }

  const insertBranch = db.prepare(`
    INSERT INTO branches (id, name, district, address, hours, phone, features_json, distance_label)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of SEED_BRANCHES) {
    insertBranch.run(
      b.id,
      b.name,
      b.district,
      b.address,
      b.hours,
      b.phone,
      JSON.stringify(b.features),
      b.distanceLabel,
    );
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, created_at, status, delivery_method, branch_id, customer_name, customer_phone,
      address, delivery_note, payment_method, subtotal, shipping_fee, discount, promo_code, total, estimated_minutes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (
      order_id, drink_id, name, image, base_price, unit_price, quantity, customization_json, is_combo, combo_detail
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const o of SEED_SAMPLE_ORDERS) {
    insertOrder.run(
      o.id,
      o.createdAt,
      o.status,
      o.deliveryMethod,
      o.branchId,
      o.customerName,
      o.customerPhone,
      o.address,
      o.deliveryNote,
      o.paymentMethod,
      o.subtotal,
      o.shippingFee,
      o.discount,
      o.promoCode,
      o.total,
      o.estimatedMinutes,
    );
    for (const item of o.items) {
      insertOrderItem.run(
        o.id,
        item.drinkId,
        item.name,
        item.image,
        item.basePrice,
        item.unitPrice,
        item.quantity,
        JSON.stringify(item.customization),
        item.isCombo ? 1 : 0,
        item.comboDetail,
      );
    }
  }

  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(
    'minhthu.design@gmail.com',
  );
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(
    'hoangnam.dev@gmail.com',
  );
}

// Helper row mappers
export function mapDrinkRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    englishName: String(row.english_name),
    category: String(row.category),
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    description: String(row.description),
    ingredients: JSON.parse(String(row.ingredients_json || '[]')) as string[],
    image: String(row.image),
    calories: Number(row.calories),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    prepMinutes: Number(row.prep_minutes),
    badges: JSON.parse(String(row.badges_json || '[]')) as string[],
    caffeineLevel: String(row.caffeine_level),
    recommendedOptions: row.recommended_json
      ? JSON.parse(String(row.recommended_json))
      : undefined,
    inStock: Boolean(row.in_stock),
  };
}

export function mapComboRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    drinkIds: JSON.parse(String(row.drink_ids_json || '[]')) as string[],
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    badge: String(row.badge),
    image: String(row.image),
    active: Boolean(row.active),
  };
}

export function mapPromoRow(row: Record<string, unknown>) {
  return {
    code: String(row.code),
    title: String(row.title),
    description: String(row.description),
    type: String(row.type) as 'percent' | 'fixed' | 'freeship',
    value: Number(row.value),
    minOrder: Number(row.min_order),
    maxDiscount: row.max_discount != null ? Number(row.max_discount) : undefined,
    active: Boolean(row.active),
    usedCount: Number(row.used_count),
  };
}

export function mapBranchRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    district: String(row.district),
    address: String(row.address),
    hours: String(row.hours),
    phone: String(row.phone),
    features: JSON.parse(String(row.features_json || '[]')) as string[],
    distanceLabel: String(row.distance_label),
  };
}

export function getOrderWithItems(orderRow: Record<string, unknown>) {
  const itemRows = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(String(orderRow.id)) as Record<string, unknown>[];

  return {
    id: String(orderRow.id),
    createdAt: String(orderRow.created_at),
    status: String(orderRow.status),
    deliveryMethod: String(orderRow.delivery_method),
    branchId: String(orderRow.branch_id),
    customerName: String(orderRow.customer_name),
    customerPhone: String(orderRow.customer_phone),
    address: String(orderRow.address),
    deliveryNote: String(orderRow.delivery_note || ''),
    paymentMethod: String(orderRow.payment_method),
    subtotal: Number(orderRow.subtotal),
    shippingFee: Number(orderRow.shipping_fee),
    discount: Number(orderRow.discount),
    promoCode: orderRow.promo_code ? String(orderRow.promo_code) : null,
    total: Number(orderRow.total),
    estimatedMinutes: Number(orderRow.estimated_minutes),
    items: itemRows.map((it) => {
      const customization = JSON.parse(String(it.customization_json || '{}'));
      const drinkId = String(it.drink_id);
      const isCombo = Boolean(it.is_combo);
      return {
        cartKey: isCombo
          ? `combo|${drinkId}`
          : `${drinkId}|${customization.size}|${customization.sweetness}|${customization.ice}|${(customization.toppingIds ?? []).join(',')}|${customization.note ?? ''}`,
        drinkId,
        name: String(it.name),
        image: String(it.image),
        basePrice: Number(it.base_price),
        unitPrice: Number(it.unit_price),
        quantity: Number(it.quantity),
        customization,
        isCombo,
        comboDetail: it.combo_detail ? String(it.combo_detail) : undefined,
      };
    }),
  };
}
