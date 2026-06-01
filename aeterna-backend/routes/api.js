const router = require('express').Router();
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const printController = require('../controllers/printController');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer setup
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `design-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|pdf|ai|psd/;
    cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
  },
});

// Cart
router.get('/cart', authMiddleware, cartController.getCart);
router.post('/cart', authMiddleware, cartController.addToCart);
router.put('/cart/:id', authMiddleware, cartController.updateCartItem);
router.delete('/cart/:id', authMiddleware, cartController.removeFromCart);
router.delete('/cart', authMiddleware, cartController.clearCart);

// Orders - User
router.post('/orders', authMiddleware, orderController.createOrder);
router.get('/orders/my', authMiddleware, orderController.getUserOrders);
router.get('/orders/my/:id', authMiddleware, orderController.getOrderById);

// Orders - Admin
router.get('/admin/orders', authMiddleware, roleMiddleware('admin'), orderController.getAllOrders);
router.get('/admin/orders/:id', authMiddleware, roleMiddleware('admin'), orderController.getAdminOrderById);
router.put('/admin/orders/:id/status', authMiddleware, roleMiddleware('admin'), orderController.updateOrderStatus);
router.get('/admin/dashboard', authMiddleware, roleMiddleware('admin'), orderController.getDashboardStats);

// Custom Prints - User
router.get('/prints/my', authMiddleware, printController.getUserPrints);
router.post('/prints', authMiddleware, upload.single('design_file'), printController.createPrint);

// Custom Prints - Admin
router.get('/admin/prints', authMiddleware, roleMiddleware('admin'), printController.getAllPrints);
router.put('/admin/prints/:id/status', authMiddleware, roleMiddleware('admin'), printController.updatePrintStatus);

// Users - Admin
router.get('/admin/users', authMiddleware, roleMiddleware('admin'), userController.getAllUsers);
router.get('/admin/users/:id', authMiddleware, roleMiddleware('admin'), userController.getUserById);
router.put('/admin/users/:id/role', authMiddleware, roleMiddleware('admin'), userController.updateUserRole);
router.delete('/admin/users/:id', authMiddleware, roleMiddleware('admin'), userController.deleteUser);

module.exports = router;
