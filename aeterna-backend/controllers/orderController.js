const db = require('../config/db');

const generateOrderNumber = () => {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `ORD-${y}${m}${d}-${rand}`;
};

exports.createOrder = async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { shipping_name, shipping_phone, shipping_address, payment_method = 'transfer', notes } = req.body;

    // Get cart items
    const [cartItems] = await conn.execute(
      `SELECT ci.*, p.base_price, p.name as product_name, pv.price_modifier, pv.size, pv.color, pv.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN product_variants pv ON ci.variant_id = pv.id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );

    if (cartItems.length === 0) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Validate stock
    for (const item of cartItems) {
      if (item.variant_id && item.stock < item.quantity) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Insufficient stock for ${item.product_name}` });
      }
    }

    const subtotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.base_price) + parseFloat(item.price_modifier || 0);
      return sum + price * item.quantity;
    }, 0);

    const shipping_cost = 15000;
    const total = subtotal + shipping_cost;
    const order_number = generateOrderNumber();

    const [orderResult] = await conn.execute(
      `INSERT INTO orders (order_number, user_id, status, subtotal, shipping_cost, total, shipping_address, shipping_name, shipping_phone, payment_method, payment_status, notes)
       VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?)`,
      [order_number, req.user.id, subtotal, shipping_cost, total, shipping_address, shipping_name, shipping_phone, payment_method, notes || null]
    );

    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      const unitPrice = parseFloat(item.base_price) + parseFloat(item.price_modifier || 0);
      const variantInfo = item.size && item.color ? `${item.size} / ${item.color}` : null;

      await conn.execute(
        `INSERT INTO order_details (order_id, product_id, variant_id, product_name, variant_info, quantity, unit_price, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.variant_id || null, item.product_name, variantInfo, item.quantity, unitPrice, unitPrice * item.quantity]
      );

      if (item.variant_id) {
        await conn.execute('UPDATE product_variants SET stock = stock - ? WHERE id = ?', [item.quantity, item.variant_id]);
      }
    }

    await conn.execute('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    await conn.commit();

    const [orders] = await conn.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json({ success: true, message: 'Order created successfully', data: orders[0] });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

exports.getUserOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [orders] = await db.execute(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [req.user.id, parseInt(limit), offset]
    );

    const [[{ total }]] = await db.execute('SELECT COUNT(*) as total FROM orders WHERE user_id = ?', [req.user.id]);

    res.json({ success: true, data: orders, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) { next(err); }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const [orders] = await db.execute('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (orders.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

    const [details] = await db.execute('SELECT * FROM order_details WHERE order_id = ?', [req.params.id]);
    res.json({ success: true, data: { ...orders[0], details } });
  } catch (err) { next(err); }
};

// Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = [];
    let params = [];

    if (status) { where.push('o.status = ?'); params.push(status); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [orders] = await db.execute(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o JOIN users u ON o.user_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await db.execute(
      `SELECT COUNT(*) as total FROM orders o ${whereClause}`, params
    );

    res.json({ success: true, data: orders, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) { next(err); }
};

exports.getAdminOrderById = async (req, res, next) => {
  try {
    const [orders] = await db.execute(
      'SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?',
      [req.params.id]
    );
    if (orders.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

    const [details] = await db.execute('SELECT * FROM order_details WHERE order_id = ?', [req.params.id]);
    res.json({ success: true, data: { ...orders[0], details } });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, payment_status } = req.body;
    await db.execute(
      'UPDATE orders SET status = ?, payment_status = ? WHERE id = ?',
      [status, payment_status, req.params.id]
    );
    const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Order updated', data: orders[0] });
  } catch (err) { next(err); }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [[stats]] = await db.execute(`
      SELECT
        (SELECT COUNT(*) FROM orders) as total_orders,
        (SELECT SUM(total) FROM orders WHERE payment_status = 'paid') as total_revenue,
        (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users,
        (SELECT COUNT(*) FROM products WHERE is_active = 1) as total_products,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') as pending_orders,
        (SELECT COUNT(*) FROM custom_prints WHERE status = 'submitted') as pending_prints
    `);

    const [recentOrders] = await db.execute(
      `SELECT o.*, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`
    );

    const [monthlySales] = await db.execute(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') as month, SUM(total) as revenue, COUNT(*) as orders
      FROM orders WHERE payment_status = 'paid' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month ORDER BY month ASC
    `);

    res.json({ success: true, data: { stats, recentOrders, monthlySales } });
  } catch (err) { next(err); }
};
