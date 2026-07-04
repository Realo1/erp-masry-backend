const express = require('express');
const cors = require('cors');
const pool = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ── Test Route ──
app.get('/', (req, res) => {
  res.json({ message: 'سيرفر عبدالرحمن المصري شغال!' });
});

// ── Seed Route ──
app.get('/api/seed', async (req, res) => {
  try {
    await pool.query(`DELETE FROM sale_items`);
    await pool.query(`DELETE FROM sales`);
    await pool.query(`DELETE FROM products`);
    await pool.query(`DELETE FROM customers`);
    await pool.query(`DELETE FROM users`);

    await pool.query(`
      INSERT INTO products (sku, name_ar, name_en, brand, model, category, price, cost, qty) VALUES
      ('HYN-OIL-001', 'فلتر زيت هيونداي إيلانترا', 'Oil Filter Hyundai Elantra', 'Hyundai', 'Elantra AD', 'فلاتر', 90, 65, 48),
      ('KIA-BLG-032', 'بلوجات كيا سيراتو K3', 'Spark Plugs Kia Cerato K3', 'Kia', 'Cerato K3', 'إشعال', 180, 140, 22),
      ('HYN-BRK-019', 'تيل فرامل هيونداي توسان', 'Brake Pads Hyundai Tucson', 'Hyundai', 'Tucson TL', 'فرامل', 200, 160, 15),
      ('KIA-OIL-001', 'فلتر زيت كيا بيكانتو', 'Oil Filter Kia Picanto', 'Kia', 'Picanto', 'فلاتر', 80, 55, 3),
      ('HYN-SPK-032', 'شمعات إشعال هيونداي كريتا', 'Spark Plugs Hyundai Creta', 'Hyundai', 'Creta', 'إشعال', 280, 200, 5),
      ('KIA-BRK-047', 'دسك فرامل كيا سبورتاج', 'Brake Disc Kia Sportage', 'Kia', 'Sportage', 'فرامل', 450, 320, 4),
      ('HYN-WPM-019', 'مضخة مياه هيونداي سوناتا', 'Water Pump Hyundai Sonata', 'Hyundai', 'Sonata', 'تبريد', 350, 260, 2),
      ('KIA-AIR-011', 'فلتر هواء كيا سبورتاج', 'Air Filter Kia Sportage', 'Kia', 'Sportage', 'فلاتر', 95, 70, 31)
    `);

    await pool.query(`
      INSERT INTO customers (name, type, phone, balance, status) VALUES
      ('مركز خدمة النيل', 'مركز صيانة', '010-2345-6789', 8500, 'نشط'),
      ('ورشة أحمد للسيارات', 'ورشة', '011-8765-4321', 3200, 'نشط'),
      ('شركة الدلتا للسيارات', 'شركة', '012-5555-0000', 22000, 'VIP'),
      ('محمود العربي', 'ميكانيكي', '015-1111-2222', 850, 'نشط'),
      ('كريم سامي', 'تجزئة', '010-9999-8888', 0, 'نشط')
    `);

    await pool.query(`
      INSERT INTO users (username, password, name, role) VALUES
      ('admin', 'admin123', 'عبدالرحمن المصري', 'مدير النظام'),
      ('sales', 'sales123', 'أحمد محمود', 'موظف مبيعات'),
      ('warehouse', 'ware123', 'محمد علي', 'أمين المخزن'),
      ('cashier', 'cash123', 'إبراهيم يوسف', 'كاشير')
    `);

    res.json({ message: 'تم إضافة البيانات بنجاح!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Products Routes ──
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  const { sku, name_ar, name_en, brand, model, category, price, cost, qty } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (sku, name_ar, name_en, brand, model, category, price, cost, qty) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
      [sku, name_ar, name_en, brand, model, category, price, cost, qty]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const { sku, name_ar, name_en, brand, model, category, price, cost, qty } = req.body;
  try {
    const result = await pool.query(
      'UPDATE products SET sku=$1, name_ar=$2, name_en=$3, brand=$4, model=$5, category=$6, price=$7, cost=$8, qty=$9 WHERE id=$10 RETURNING *',
      [sku, name_ar, name_en, brand, model, category, price, cost, qty, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM products WHERE id=$1', [id]);
    res.json({ message: 'تم الحذف بنجاح' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Customers Routes ──
app.get('/api/customers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customers', async (req, res) => {
  const { name, type, phone, balance, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO customers (name, type, phone, balance, status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, type, phone, balance, status]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, type, phone, balance, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE customers SET name=$1, type=$2, phone=$3, balance=$4, status=$5 WHERE id=$6 RETURNING *',
      [name, type, phone, balance, status, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM customers WHERE id=$1', [id]);
    res.json({ message: 'تم الحذف بنجاح' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Sales Routes ──
app.get('/api/sales', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as customer_name 
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id 
      ORDER BY s.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sales/:id/items', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM sale_items WHERE sale_id=$1', [id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sales', async (req, res) => {
  const { customer_id, items, status } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'لازم تضيف صنف واحد على الأقل' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.price * (1 - (i.discount || 0) / 100), 0);
    const taxAmount = subtotal * 0.14;
    const total = subtotal + taxAmount;
    const invoiceNo = 'INV-' + Date.now().toString().slice(-6);
    const saleResult = await client.query(
      'INSERT INTO sales (invoice_no, customer_id, total, tax, status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [invoiceNo, customer_id || null, total, taxAmount, status || 'مكتمل']
    );
    const sale = saleResult.rows[0];
    for (const item of items) {
      await client.query(
        'INSERT INTO sale_items (sale_id, product_id, product_name, qty, price, discount) VALUES ($1,$2,$3,$4,$5,$6)',
        [sale.id, item.product_id || null, item.name, item.qty, item.price, item.discount || 0]
      );
      if (item.product_id) {
        await client.query('UPDATE products SET qty = qty - $1 WHERE id = $2', [item.qty, item.product_id]);
      }
    }
    await client.query('COMMIT');
    res.json({ ...sale, items });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ── Reports Routes ──

// تقرير المبيعات الإجمالي
app.get('/api/reports/sales-summary', async (req, res) => {
  try {
    const total = await pool.query(`SELECT COUNT(*) as count, COALESCE(SUM(total),0) as revenue, COALESCE(SUM(tax),0) as tax FROM sales`);
    const today = await pool.query(`SELECT COUNT(*) as count, COALESCE(SUM(total),0) as revenue FROM sales WHERE DATE(created_at) = CURRENT_DATE`);
    const thisMonth = await pool.query(`SELECT COUNT(*) as count, COALESCE(SUM(total),0) as revenue FROM sales WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)`);
    res.json({
      total: total.rows[0],
      today: today.rows[0],
      thisMonth: thisMonth.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تقرير المبيعات اليومية (آخر 30 يوم)
app.get('/api/reports/daily-sales', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as invoices,
        COALESCE(SUM(total),0) as revenue,
        COALESCE(SUM(tax),0) as tax
      FROM sales
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تقرير أكثر الأصناف مبيعاً
app.get('/api/reports/top-products', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        si.product_name,
        SUM(si.qty) as total_qty,
        COALESCE(SUM(si.qty * si.price),0) as total_revenue,
        COUNT(DISTINCT si.sale_id) as invoice_count
      FROM sale_items si
      GROUP BY si.product_name
      ORDER BY total_qty DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تقرير أفضل العملاء
app.get('/api/reports/top-customers', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COALESCE(c.name, 'عميل نقدي') as name,
        c.type,
        COUNT(s.id) as invoice_count,
        COALESCE(SUM(s.total),0) as total_spent
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      GROUP BY c.name, c.type
      ORDER BY total_spent DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تقرير المخزون
app.get('/api/reports/inventory', async (req, res) => {
  try {
    const summary = await pool.query(`
      SELECT 
        COUNT(*) as total_products,
        SUM(qty) as total_qty,
        COALESCE(SUM(qty * cost),0) as total_cost_value,
        COALESCE(SUM(qty * price),0) as total_sale_value,
        COUNT(CASE WHEN qty <= 5 THEN 1 END) as low_stock_count,
        COUNT(CASE WHEN qty = 0 THEN 1 END) as out_of_stock
      FROM products
    `);
    const byCategory = await pool.query(`
      SELECT 
        category,
        COUNT(*) as count,
        SUM(qty) as total_qty,
        COALESCE(SUM(qty * price),0) as value
      FROM products
      GROUP BY category
      ORDER BY value DESC
    `);
    const byBrand = await pool.query(`
      SELECT 
        brand,
        COUNT(*) as count,
        SUM(qty) as total_qty,
        COALESCE(SUM(qty * price),0) as value
      FROM products
      GROUP BY brand
    `);
    res.json({
      summary: summary.rows[0],
      byCategory: byCategory.rows,
      byBrand: byBrand.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تقرير الأرباح
app.get('/api/reports/profit', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COALESCE(SUM(si.qty * si.price * (1 - si.discount/100)),0) as revenue,
        COALESCE(SUM(si.qty * p.cost),0) as cost,
        COALESCE(SUM(si.qty * si.price * (1 - si.discount/100)) - SUM(si.qty * p.cost),0) as profit
      FROM sale_items si
      LEFT JOIN products p ON si.product_id = p.id
    `);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Users / Login ──
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE username=$1 AND password=$2',
      [username, password]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
    const user = result.rows[0];
    res.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`السيرفر شغال على http://localhost:${PORT}`);
});