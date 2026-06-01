const router = require('express').Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public
router.get('/', productController.getAllProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProductById);

// Admin
router.post('/', authMiddleware, roleMiddleware('admin'), productController.createProduct);
router.put('/:id', authMiddleware, roleMiddleware('admin'), productController.updateProduct);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), productController.deleteProduct);

// Variants
router.post('/variants/create', authMiddleware, roleMiddleware('admin'), productController.createVariant);
router.put('/variants/:id', authMiddleware, roleMiddleware('admin'), productController.updateVariant);
router.delete('/variants/:id', authMiddleware, roleMiddleware('admin'), productController.deleteVariant);

module.exports = router;
