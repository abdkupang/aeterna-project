const db = require('../config/db');

exports.getCart = async (req, res, next) => {
  try {
    const [items] = await db.execute(
      `SELECT ci.id, ci.quantity, ci.product_id, ci.variant_id,
        p.name, p.image, p.base_price, p.slug,
        pv.size, pv.color, pv.color_hex, pv.price_modifier, pv.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN product_variants pv ON ci.variant_id = pv.id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );

    const total = items.reduce((sum, item) => {
      const price = parseFloat(item.base_price) + parseFloat(item.price_modifier || 0);
      return sum + price * item.quantity;
    }, 0);

    res.json({ success: true, data: { items, total } });
  } catch (err) { next(err); }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { product_id, variant_id, quantity = 1 } = req.body;

    const [existing] = await db.execute(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND variant_id <=> ?',
      [req.user.id, product_id, variant_id || null]
    );

    if (existing.length > 0) {
      await db.execute(
        'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
        [parseInt(quantity), existing[0].id]
      );
    } else {
      await db.execute(
        'INSERT INTO cart_items (user_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
        [req.user.id, product_id, variant_id || null, parseInt(quantity)]
      );
    }

    res.json({ success: true, message: 'Item added to cart' });
  } catch (err) { next(err); }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    if (parseInt(quantity) <= 0) {
      await db.execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      return res.json({ success: true, message: 'Item removed from cart' });
    }

    await db.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
      [parseInt(quantity), req.params.id, req.user.id]
    );

    res.json({ success: true, message: 'Cart updated' });
  } catch (err) { next(err); }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    await db.execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (err) { next(err); }
};

exports.clearCart = async (req, res, next) => {
  try {
    await db.execute('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) { next(err); }
};
