import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// Views
import HomeView from '../views/HomeView.vue'
import CatalogView from '../views/user/CatalogView.vue'
import ProductDetailView from '../views/user/ProductDetailView.vue'
import CartView from '../views/user/CartView.vue'
import CheckoutView from '../views/user/CheckoutView.vue'
import OrdersView from '../views/user/OrdersView.vue'
import OrderDetailView from '../views/user/OrderDetailView.vue'
import ProfileView from '../views/user/ProfileView.vue'
import CustomPrintView from '../views/user/CustomPrintView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

// Admin Views
import AdminDashboard from '../views/admin/DashboardView.vue'
import AdminProducts from '../views/admin/ProductsView.vue'
import AdminOrders from '../views/admin/OrdersView.vue'
import AdminUsers from '../views/admin/UsersView.vue'
import AdminPrints from '../views/admin/PrintsView.vue'

const routes = [
  { path: '/', component: HomeView, name: 'home' },
  { path: '/catalog', component: CatalogView, name: 'catalog' },
  { path: '/product/:slug', component: ProductDetailView, name: 'product-detail' },
  { path: '/login', component: LoginView, name: 'login', meta: { guestOnly: true } },
  { path: '/register', component: RegisterView, name: 'register', meta: { guestOnly: true } },
  {
    path: '/cart', component: CartView, name: 'cart',
    meta: { requiresAuth: true }
  },
  {
    path: '/checkout', component: CheckoutView, name: 'checkout',
    meta: { requiresAuth: true }
  },
  {
    path: '/orders', component: OrdersView, name: 'orders',
    meta: { requiresAuth: true }
  },
  {
    path: '/orders/:id', component: OrderDetailView, name: 'order-detail',
    meta: { requiresAuth: true }
  },
  {
    path: '/profile', component: ProfileView, name: 'profile',
    meta: { requiresAuth: true }
  },
  {
    path: '/custom-print', component: CustomPrintView, name: 'custom-print',
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', component: AdminDashboard, name: 'admin-dashboard' },
      { path: 'products', component: AdminProducts, name: 'admin-products' },
      { path: 'orders', component: AdminOrders, name: 'admin-orders' },
      { path: 'users', component: AdminUsers, name: 'admin-users' },
      { path: 'prints', component: AdminPrints, name: 'admin-prints' },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return next(auth.isAdmin ? '/admin' : '/')
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next('/')
  }
  next()
})

export default router
