import crypto from 'node:crypto';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  FREE_SHIPPING_THRESHOLD,
  SIZE_OPTIONS,
  STANDARD_SHIPPING_FEE,
  TOPPING_OPTIONS,
} from '../../src/data/catalog.ts';
import {
  db,
  DB_PATH,
  getOrderWithItems,
  mapBranchRow,
  mapComboRow,
  mapDrinkRow,
  mapPromoRow,
  seedDatabaseIfEmpty,
} from './db.ts';

seedDatabaseIfEmpty();

const app = express();
const PORT = Number(process.env.PORT || 3001);

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'suong2026';
const validAdminTokens = new Set<string>();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !validAdminTokens.has(token)) {
    res.status(401).json({ error: 'Vui lòng đăng nhập quyền quản trị.' });
    return;
  }
  next();
}

function evaluatePromo(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  const row = db
    .prepare('SELECT * FROM promo_codes WHERE code = ? AND active = 1')
    .get(normalized) as Record<string, unknown> | undefined;

  if (!row) {
    return { valid: false as const, message: `Mã "${normalized}" không tồn tại hoặc đã tạm ngưng.` };
  }
  const promo = mapPromoRow(row);
  if (subtotal < promo.minOrder) {
    return {
      valid: false as const,
      message: `Đơn tối thiểu ${new Intl.NumberFormat('vi-VN').format(promo.minOrder)}₫ để dùng mã ${promo.code}.`,
    };
  }

  let discount = 0;
  if (promo.type === 'percent') {
    const raw = Math.round((subtotal * promo.value) / 100);
    discount = promo.maxDiscount ? Math.min(raw, promo.maxDiscount) : raw;
  } else if (promo.type === 'fixed') {
    discount = Math.min(promo.value, subtotal);
  }

  return {
    valid: true as const,
    promo,
    discount,
    freeShipping: promo.type === 'freeship',
    message: `Áp dụng thành công mã ${promo.code} — ${promo.title}`,
  };
}

// ---------- PUBLIC STOREFRONT ENDPOINTS ----------

app.get('/api/health', (_req, res) => {
  const drinksCount = (db.prepare('SELECT COUNT(*) AS c FROM drinks').get() as { c: number }).c;
  const ordersCount = (db.prepare('SELECT COUNT(*) AS c FROM orders').get() as { c: number }).c;
  res.json({
    status: 'ok',
    service: 'SƯƠNG Beverage Backend API',
    database: DB_PATH,
    drinksCount,
    ordersCount,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/catalog', (_req, res) => {
  const drinks = (
    db.prepare('SELECT * FROM drinks ORDER BY review_count DESC, created_at DESC').all() as Record<
      string,
      unknown
    >[]
  ).map(mapDrinkRow);

  const combos = (
    db.prepare('SELECT * FROM combos WHERE active = 1').all() as Record<string, unknown>[]
  ).map(mapComboRow);

  const promoCodes = (
    db.prepare('SELECT * FROM promo_codes WHERE active = 1').all() as Record<string, unknown>[]
  ).map(mapPromoRow);

  const branches = (
    db.prepare('SELECT * FROM branches').all() as Record<string, unknown>[]
  ).map(mapBranchRow);

  res.json({
    drinks,
    combos,
    promoCodes,
    branches,
    sizes: SIZE_OPTIONS,
    toppings: TOPPING_OPTIONS,
    shippingPolicy: {
      freeThreshold: FREE_SHIPPING_THRESHOLD,
      standardFee: STANDARD_SHIPPING_FEE,
    },
  });
});

app.post('/api/promos/validate', (req, res) => {
  const { code, subtotal } = req.body as { code?: string; subtotal?: number };
  if (!code || typeof code !== 'string') {
    res.status(400).json({ valid: false, message: 'Vui lòng nhập mã ưu đãi.' });
    return;
  }
  const result = evaluatePromo(code, Math.max(0, Number(subtotal || 0)));
  if (!result.valid) {
    res.status(400).json(result);
    return;
  }
  res.json(result);
});

app.get('/api/orders', (req, res) => {
  const idsParam = typeof req.query.ids === 'string' ? req.query.ids : '';
  const phoneParam = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';

  let rows: Record<string, unknown>[] = [];
  if (idsParam) {
    const ids = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length > 0) {
      const placeholders = ids.map(() => '?').join(',');
      rows = db
        .prepare(`SELECT * FROM orders WHERE id IN (${placeholders}) ORDER BY created_at DESC`)
        .all(...ids) as Record<string, unknown>[];
    }
  } else if (phoneParam) {
    rows = db
      .prepare('SELECT * FROM orders WHERE customer_phone = ? ORDER BY created_at DESC')
      .all(phoneParam) as Record<string, unknown>[];
  } else {
    rows = db
      .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 20')
      .all() as Record<string, unknown>[];
  }

  res.json({ orders: rows.map(getOrderWithItems) });
});

app.get('/api/orders/:id', (req, res) => {
  const row = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
    return;
  }
  res.json({ order: getOrderWithItems(row) });
});

app.post('/api/orders', (req, res) => {
  const {
    customerName,
    customerPhone,
    address,
    deliveryNote = '',
    deliveryMethod = 'delivery',
    branchId = 'branch-q1',
    paymentMethod = 'vietqr',
    promoCode = null,
    items,
  } = req.body as {
    customerName?: string;
    customerPhone?: string;
    address?: string;
    deliveryNote?: string;
    deliveryMethod?: 'delivery' | 'pickup';
    branchId?: string;
    paymentMethod?: 'cod' | 'vietqr' | 'momo' | 'zalopay';
    promoCode?: string | null;
    items?: Array<{
      drinkId: string;
      quantity: number;
      isCombo?: boolean;
      customization?: {
        size?: string;
        sweetness?: string;
        ice?: string;
        toppingIds?: string[];
        note?: string;
      };
    }>;
  };

  if (!customerName?.trim() || !customerPhone?.trim() || !address?.trim()) {
    res.status(400).json({ error: 'Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ.' });
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Giỏ hàng đang trống.' });
    return;
  }

  // Server-side price recalculation from SQLite
  const verifiedItems: Array<{
    drinkId: string;
    name: string;
    image: string;
    basePrice: number;
    unitPrice: number;
    quantity: number;
    customization: {
      size: string;
      sweetness: string;
      ice: string;
      toppingIds: string[];
      note: string;
    };
    isCombo: boolean;
    comboDetail: string | null;
  }> = [];

  for (const rawItem of items) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(rawItem.quantity || 1))));

    if (rawItem.isCombo) {
      const comboRow = db
        .prepare('SELECT * FROM combos WHERE id = ? AND active = 1')
        .get(rawItem.drinkId) as Record<string, unknown> | undefined;
      if (!comboRow) {
        res.status(400).json({ error: `Combo "${rawItem.drinkId}" không còn áp dụng.` });
        return;
      }
      const combo = mapComboRow(comboRow);
      verifiedItems.push({
        drinkId: combo.id,
        name: combo.name,
        image: combo.image,
        basePrice: combo.price,
        unitPrice: combo.price,
        quantity: qty,
        customization: {
          size: 'M',
          sweetness: '70%',
          ice: 'Đá vừa',
          toppingIds: [],
          note: '',
        },
        isCombo: true,
        comboDetail: combo.description,
      });
    } else {
      const drinkRow = db
        .prepare('SELECT * FROM drinks WHERE id = ?')
        .get(rawItem.drinkId) as Record<string, unknown> | undefined;
      if (!drinkRow) {
        res.status(400).json({ error: `Sản phẩm "${rawItem.drinkId}" không tồn tại.` });
        return;
      }
      const drink = mapDrinkRow(drinkRow);
      if (!drink.inStock) {
        res.status(400).json({ error: `Món "${drink.name}" hiện đang tạm hết hàng.` });
        return;
      }

      const size = rawItem.customization?.size ?? 'M';
      const sizeDelta = SIZE_OPTIONS.find((s) => s.id === size)?.priceDelta ?? 0;
      const toppingIds = Array.isArray(rawItem.customization?.toppingIds)
        ? rawItem.customization.toppingIds.filter((id) =>
            TOPPING_OPTIONS.some((t) => t.id === id),
          )
        : [];
      const toppingSum = toppingIds.reduce(
        (sum, id) => sum + (TOPPING_OPTIONS.find((t) => t.id === id)?.price ?? 0),
        0,
      );

      verifiedItems.push({
        drinkId: drink.id,
        name: drink.name,
        image: drink.image,
        basePrice: drink.price,
        unitPrice: drink.price + sizeDelta + toppingSum,
        quantity: qty,
        customization: {
          size,
          sweetness: rawItem.customization?.sweetness ?? '70%',
          ice: rawItem.customization?.ice ?? 'Đá vừa',
          toppingIds,
          note: String(rawItem.customization?.note ?? '').slice(0, 200),
        },
        isCombo: false,
        comboDetail: null,
      });
    }
  }

  const subtotal = verifiedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  let discount = 0;
  let appliedPromoCode: string | null = null;
  let promoFreeship = false;

  if (promoCode && typeof promoCode === 'string') {
    const promoEval = evaluatePromo(promoCode, subtotal);
    if (promoEval.valid) {
      discount = promoEval.discount;
      appliedPromoCode = promoEval.promo.code;
      promoFreeship = promoEval.freeShipping;
    }
  }

  const shippingFee =
    deliveryMethod === 'pickup' || subtotal >= FREE_SHIPPING_THRESHOLD || promoFreeship
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const orderId = `SG-${Math.floor(1000 + Math.random() * 9000)}`;
  const createdAt = new Date().toISOString();
  const estimatedMinutes = deliveryMethod === 'pickup' ? 12 : 25;

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO orders (
        id, created_at, status, delivery_method, branch_id, customer_name, customer_phone,
        address, delivery_note, payment_method, subtotal, shipping_fee, discount, promo_code, total, estimated_minutes
      ) VALUES (?, ?, 'confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      createdAt,
      deliveryMethod,
      branchId,
      customerName.trim(),
      customerPhone.trim(),
      address.trim(),
      deliveryNote.trim(),
      paymentMethod,
      subtotal,
      shippingFee,
      discount,
      appliedPromoCode,
      total,
      estimatedMinutes,
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, drink_id, name, image, base_price, unit_price, quantity, customization_json, is_combo, combo_detail
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of verifiedItems) {
      insertItem.run(
        orderId,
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

    if (appliedPromoCode) {
      db.prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?').run(
        appliedPromoCode,
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Order insert error:', err);
    res.status(500).json({ error: 'Không thể tạo đơn hàng. Vui lòng thử lại.' });
    return;
  }

  const createdRow = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(orderId) as Record<string, unknown>;
  res.status(201).json({ order: getOrderWithItems(createdRow) });
});

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Email không hợp lệ.' });
    return;
  }
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ ok: true, email });
});

// ---------- ADMIN MANAGEMENT ENDPOINTS ----------

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = crypto.randomBytes(24).toString('hex');
    validAdminTokens.add(token);
    res.json({ token, adminName: 'Quản lý Xưởng SƯƠNG' });
    return;
  }
  res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
});

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const allOrdersRows = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC')
    .all() as Record<string, unknown>[];
  const orders = allOrdersRows.map(getOrderWithItems);

  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const activeOrders = orders.filter(
    (o) => o.status === 'confirmed' || o.status === 'brewing' || o.status === 'delivering',
  ).length;

  const drinks = (
    db.prepare('SELECT * FROM drinks ORDER BY created_at DESC, review_count DESC').all() as Record<
      string,
      unknown
    >[]
  ).map(mapDrinkRow);

  const promos = (
    db.prepare('SELECT * FROM promo_codes ORDER BY code ASC').all() as Record<string, unknown>[]
  ).map(mapPromoRow);

  const subscribers = db
    .prepare('SELECT id, email, created_at FROM newsletter_subscribers ORDER BY id DESC')
    .all() as Array<{ id: number; email: string; created_at: string }>;

  res.json({
    stats: {
      totalRevenue: revenue,
      totalOrders: orders.length,
      activeOrders,
      completedOrders: orders.filter((o) => o.status === 'completed').length,
      totalDrinks: drinks.length,
      outOfStockDrinks: drinks.filter((d) => !d.inStock).length,
      subscribersCount: subscribers.length,
    },
    orders,
    drinks,
    promos,
    subscribers,
  });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const allowed = ['confirmed', 'brewing', 'delivering', 'completed', 'cancelled'];
  const status = String(req.body?.status || '');
  if (!allowed.includes(status)) {
    res.status(400).json({ error: 'Trạng thái đơn không hợp lệ.' });
    return;
  }

  const info = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
    return;
  }
  const updated = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(req.params.id) as Record<string, unknown>;
  res.json({ order: getOrderWithItems(updated) });
});

app.post('/api/admin/drinks', requireAdmin, (req, res) => {
  const body = req.body as {
    name?: string;
    englishName?: string;
    category?: string;
    price?: number;
    description?: string;
    ingredients?: string[];
    image?: string;
    calories?: number;
    caffeineLevel?: string;
    badges?: string[];
  };

  if (!body.name?.trim() || !body.category || !body.price) {
    res.status(400).json({ error: 'Vui lòng nhập tên món, danh mục và giá bán.' });
    return;
  }

  const slug =
    body.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Math.floor(100 + Math.random() * 900);

  db.prepare(`
    INSERT INTO drinks (
      id, name, english_name, category, price, original_price, description,
      ingredients_json, image, calories, rating, review_count, prep_minutes,
      badges_json, caffeine_level, recommended_json, in_stock
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 5.0, 1, 5, ?, ?, NULL, 1)
  `).run(
    slug,
    body.name.trim(),
    (body.englishName || 'House Special Craft Drink').trim(),
    body.category,
    Math.max(10000, Math.round(Number(body.price))),
    (body.description || 'Thức uống mới pha chế thủ công mỗi ngày tại SƯƠNG.').trim(),
    JSON.stringify(body.ingredients?.length ? body.ingredients : ['Nguyên liệu tươi theo mùa']),
    body.image?.trim() || '/images/tra-vai-hoa-hong.jpg',
    Number(body.calories || 140),
    JSON.stringify(body.badges?.length ? body.badges : ['Mới']),
    body.caffeineLevel || 'Nhẹ',
  );

  const created = db.prepare('SELECT * FROM drinks WHERE id = ?').get(slug) as Record<
    string,
    unknown
  >;
  res.status(201).json({ drink: mapDrinkRow(created) });
});

app.patch('/api/admin/drinks/:id', requireAdmin, (req, res) => {
  const existing = db
    .prepare('SELECT * FROM drinks WHERE id = ?')
    .get(req.params.id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    return;
  }

  const body = req.body as {
    name?: string;
    price?: number;
    description?: string;
    inStock?: boolean;
  };

  db.prepare(`
    UPDATE drinks
    SET name = ?, price = ?, description = ?, in_stock = ?
    WHERE id = ?
  `).run(
    body.name?.trim() ?? String(existing.name),
    body.price != null ? Math.max(10000, Math.round(Number(body.price))) : Number(existing.price),
    body.description?.trim() ?? String(existing.description),
    body.inStock != null ? (body.inStock ? 1 : 0) : Number(existing.in_stock),
    req.params.id,
  );

  const updated = db
    .prepare('SELECT * FROM drinks WHERE id = ?')
    .get(req.params.id) as Record<string, unknown>;
  res.json({ drink: mapDrinkRow(updated) });
});

app.delete('/api/admin/drinks/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM drinks WHERE id = ?').run(req.params.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    return;
  }
  res.json({ ok: true, id: req.params.id });
});

app.post('/api/admin/promos', requireAdmin, (req, res) => {
  const body = req.body as {
    code?: string;
    title?: string;
    description?: string;
    type?: 'percent' | 'fixed' | 'freeship';
    value?: number;
    minOrder?: number;
    maxDiscount?: number;
  };
  const code = body.code?.trim().toUpperCase();
  if (!code || !body.title?.trim() || !body.type) {
    res.status(400).json({ error: 'Vui lòng nhập đầy đủ mã, tiêu đề và loại giảm giá.' });
    return;
  }
  try {
    db.prepare(`
      INSERT INTO promo_codes (code, title, description, type, value, min_order, max_discount, active, used_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
    `).run(
      code,
      body.title.trim(),
      (body.description || body.title).trim(),
      body.type,
      Number(body.value || 0),
      Number(body.minOrder || 0),
      body.maxDiscount ? Number(body.maxDiscount) : null,
    );
  } catch {
    res.status(409).json({ error: `Mã ưu đãi "${code}" đã tồn tại.` });
    return;
  }
  const created = db
    .prepare('SELECT * FROM promo_codes WHERE code = ?')
    .get(code) as Record<string, unknown>;
  res.status(201).json({ promo: mapPromoRow(created) });
});

app.patch('/api/admin/promos/:code', requireAdmin, (req, res) => {
  const code = req.params.code.toUpperCase();
  const active = req.body?.active ? 1 : 0;
  const info = db
    .prepare('UPDATE promo_codes SET active = ? WHERE code = ?')
    .run(active, code);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Không tìm thấy mã ưu đãi.' });
    return;
  }
  const updated = db
    .prepare('SELECT * FROM promo_codes WHERE code = ?')
    .get(code) as Record<string, unknown>;
  res.json({ promo: mapPromoRow(updated) });
});

app.listen(PORT, () => {
  console.log(`SƯƠNG Backend API đang chạy tại http://localhost:${PORT}`);
  console.log(`SQLite Database: ${DB_PATH}`);
});
