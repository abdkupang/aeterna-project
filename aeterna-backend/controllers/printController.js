const db = require('../config/db');

exports.getUserPrints = async (req, res, next) => {
  try {
    const [prints] = await db.execute(
      `SELECT cp.*, p.name as product_name FROM custom_prints cp
       LEFT JOIN products p ON cp.product_id = p.id
       WHERE cp.user_id = ? ORDER BY cp.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: prints });
  } catch (err) { next(err); }
};

exports.createPrint = async (req, res, next) => {
  try {
    const { product_id, design_notes, print_location, print_technique, quantity } = req.body;
    const design_file = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await db.execute(
      `INSERT INTO custom_prints (user_id, product_id, design_file, design_notes, print_location, print_technique, quantity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'submitted')`,
      [req.user.id, product_id || null, design_file, design_notes || null, print_location || 'front', print_technique || 'sablon', parseInt(quantity) || 1]
    );

    const [prints] = await db.execute('SELECT * FROM custom_prints WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Custom print request submitted', data: prints[0] });
  } catch (err) { next(err); }
};

exports.getAllPrints = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = [];
    let params = [];
    if (status) { where.push('cp.status = ?'); params.push(status); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [prints] = await db.execute(
      `SELECT cp.*, u.name as user_name, u.email as user_email, p.name as product_name
       FROM custom_prints cp
       JOIN users u ON cp.user_id = u.id
       LEFT JOIN products p ON cp.product_id = p.id
       ${whereClause}
       ORDER BY cp.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await db.execute(
      `SELECT COUNT(*) as total FROM custom_prints cp ${whereClause}`, params
    );

    res.json({ success: true, data: prints, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) { next(err); }
};

exports.updatePrintStatus = async (req, res, next) => {
  try {
    const { status, admin_notes, estimated_price } = req.body;
    await db.execute(
      'UPDATE custom_prints SET status = ?, admin_notes = ?, estimated_price = ? WHERE id = ?',
      [status, admin_notes || null, estimated_price || null, req.params.id]
    );
    const [prints] = await db.execute('SELECT * FROM custom_prints WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Print status updated', data: prints[0] });
  } catch (err) { next(err); }
};
