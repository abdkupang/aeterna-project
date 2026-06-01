const db = require('../config/db');

exports.getAllProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, sort = 'newest' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = ['p.is_active = 1'];
    let params = [];

    if (category) { where.push('p.category = ?'); params.push(category); }
    if (search) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    let orderClause = 'ORDER BY p.created_at DESC';
    if (sort === 'price_asc') orderClause = 'ORDER BY p.base_price ASC';
    if (sort === 'price_desc') orderClause = 'ORDER BY p.base_price DESC';
    if (sort === 'name_asc') orderClause = 'ORDER BY p.name ASC';

    const [products] = await db.execute(
      `SELECT p.*, 
        MIN(pv.price_modifier) as min_modifier,
        COUNT(DISTINCT pv.color) as color_count,
        SUM(pv.stock) as total_stock
       FROM products p
       LEFT JOIN product_variants pv ON p.id = pv.product_id
       ${whereClause}
       GROUP BY p.id
       ${orderClause}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await db.execute(
      `SELECT COUNT(DISTINCT p.id) as total FROM products p ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getProductBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const [products] = await db.execute(
      'SELECT * FROM products WHERE slug = ? AND is_active = 1',
      [slug]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const product = products[0];

    const [variants] = await db.execute(
      'SELECT * FROM product_variants WHERE product_id = ? ORDER BY size, color',
      [product.id]
    );

    res.json({ success: true, data: { ...product, variants } });
  } catch (err) {
    next(err);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (products.length === 0) return res.status(404).json({ success: false, message: 'Product not found' });

    const [variants] = await db.execute('SELECT * FROM product_variants WHERE product_id = ? ORDER BY size, color', [req.params.id]);
    res.json({ success: true, data: { ...products[0], variants } });
  } catch (err) { next(err); }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, category, base_price, image, is_active, is_customizable } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const [result] = await db.execute(
      'INSERT INTO products (name, slug, description, category, base_price, image, is_active, is_customizable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, slug, description || null, category, parseFloat(base_price), image || null, is_active ?? 1, is_customizable ?? 1]
    );

    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Product created', data: products[0] });
  } catch (err) { next(err); }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, category, base_price, image, is_active, is_customizable } = req.body;

    await db.execute(
      'UPDATE products SET name=?, description=?, category=?, base_price=?, image=?, is_active=?, is_customizable=? WHERE id=?',
      [name, description || null, category, parseFloat(base_price), image || null, is_active ?? 1, is_customizable ?? 1, id]
    );

    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product updated', data: products[0] });
  } catch (err) { next(err); }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    await db.execute('UPDATE products SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deactivated' });
  } catch (err) { next(err); }
};

// Variant management
exports.createVariant = async (req, res, next) => {
  try {
    const { product_id, size, color, color_hex, stock, price_modifier, sku } = req.body;
    const [result] = await db.execute(
      'INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [product_id, size, color, color_hex || '#000000', parseInt(stock), parseFloat(price_modifier || 0), sku || null]
    );
    const [variants] = await db.execute('SELECT * FROM product_variants WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Variant created', data: variants[0] });
  } catch (err) { next(err); }
};

exports.updateVariant = async (req, res, next) => {
  try {
    const { size, color, color_hex, stock, price_modifier, sku } = req.body;
    await db.execute(
      'UPDATE product_variants SET size=?, color=?, color_hex=?, stock=?, price_modifier=?, sku=? WHERE id=?',
      [size, color, color_hex || '#000000', parseInt(stock), parseFloat(price_modifier || 0), sku || null, req.params.id]
    );
    const [variants] = await db.execute('SELECT * FROM product_variants WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Variant updated', data: variants[0] });
  } catch (err) { next(err); }
};

exports.deleteVariant = async (req, res, next) => {
  try {
    await db.execute('DELETE FROM product_variants WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Variant deleted' });
  } catch (err) { next(err); }
};
