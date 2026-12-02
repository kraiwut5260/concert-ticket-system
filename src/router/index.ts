import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/CustomerLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('@/customer/home/HomePage.vue') },
        { path: 'events', name: 'events', component: () => import('@/customer/events/EventsPage.vue') },
        {
          path: 'events/:id',
          name: 'event-detail',
          component: () => import('@/customer/event-detail/EventDetailPage.vue'),
        },
        {
          path: 'events/:id/seats/:scheduleId',
          name: 'seat-selection',
          component: () => import('@/customer/seat-selection/SeatSelectionPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'checkout/:bookingId',
          name: 'checkout',
          component: () => import('@/customer/checkout/CheckoutPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'payment/:bookingId',
          name: 'payment',
          component: () => import('@/customer/payment/PaymentPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'my-bookings',
          name: 'my-bookings',
          component: () => import('@/customer/my-bookings/MyBookingsPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'my-tickets',
          name: 'my-tickets',
          component: () => import('@/customer/my-tickets/MyTicketsPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'tickets/:id',
          name: 'ticket-detail',
          component: () => import('@/customer/my-tickets/TicketDetailPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/customer/profile/ProfilePage.vue'),
          meta: { requiresAuth: true },
        },
        { path: 'login', name: 'login', component: () => import('@/core/auth/LoginPage.vue') },
        { path: 'register', name: 'register', component: () => import('@/core/auth/RegisterPage.vue') },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
      children: [
        { path: '', name: 'admin-dashboard', component: () => import('@/admin/dashboard/DashboardPage.vue') },
        { path: 'users', name: 'admin-users', component: () => import('@/admin/users/UsersPage.vue') },
        { path: 'roles', name: 'admin-roles', component: () => import('@/admin/roles/RolesPage.vue') },
        { path: 'organizers', name: 'admin-organizers', component: () => import('@/admin/organizers/OrganizersPage.vue') },
        { path: 'artists', name: 'admin-artists', component: () => import('@/admin/artists/ArtistsPage.vue') },
        { path: 'venues', name: 'admin-venues', component: () => import('@/admin/venues/VenuesPage.vue') },
        { path: 'zones', name: 'admin-zones', component: () => import('@/admin/zones/ZonesPage.vue') },
        { path: 'seats', name: 'admin-seats', component: () => import('@/admin/seats/SeatsPage.vue') },
        { path: 'system', name: 'admin-system', component: () => import('@/admin/system/SystemPage.vue') },
      ],
    },
    {
      path: '/organizer',
      component: () => import('@/layouts/OrganizerLayout.vue'),
      meta: { requiresAuth: true, roles: ['ORGANIZER', 'ADMIN'] },
      children: [
        { path: '', name: 'org-events', component: () => import('@/organizer/events/EventsManagePage.vue') },
        { path: 'schedules', name: 'org-schedules', component: () => import('@/organizer/schedules/SchedulesPage.vue') },
        { path: 'ticket-types', name: 'org-ticket-types', component: () => import('@/organizer/ticket-types/TicketTypesPage.vue') },
        { path: 'ticket-prices', name: 'org-ticket-prices', component: () => import('@/organizer/ticket-prices/TicketPricesPage.vue') },
        { path: 'inventory', name: 'org-inventory', component: () => import('@/organizer/inventory/InventoryPage.vue') },
        { path: 'promotions', name: 'org-promotions', component: () => import('@/organizer/promotions/PromotionsPage.vue') },
        { path: 'bookings', name: 'org-bookings', component: () => import('@/organizer/bookings/BookingsManagePage.vue') },
      ],
    },
    {
      path: '/staff',
      component: () => import('@/layouts/StaffLayout.vue'),
      meta: { requiresAuth: true, roles: ['STAFF', 'ADMIN'] },
      children: [
        { path: '', name: 'staff-checkin', component: () => import('@/staff/check-in/CheckInPage.vue') },
        { path: 'scanner', name: 'staff-scanner', component: () => import('@/staff/qr-scanner/QrScannerPage.vue') },
        { path: 'history', name: 'staff-history', component: () => import('@/staff/history/HistoryPage.vue') },
      ],
    },
    {
      path: '/reports',
      component: () => import('@/layouts/ReportsLayout.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN', 'ORGANIZER'] },
      children: [
        { path: '', name: 'report-sales', component: () => import('@/reports/sales/SalesReportPage.vue') },
        { path: 'booking', name: 'report-booking', component: () => import('@/reports/booking/BookingReportPage.vue') },
        { path: 'ticket', name: 'report-ticket', component: () => import('@/reports/ticket/TicketReportPage.vue') },
        { path: 'payment', name: 'report-payment', component: () => import('@/reports/payment/PaymentReportPage.vue') },
        { path: 'check-in', name: 'report-checkin', component: () => import('@/reports/check-in/CheckInReportPage.vue') },
      ],
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  const roles = to.meta.roles as string[] | undefined
  if (roles && !roles.some((r) => auth.hasRole(r as 'ADMIN' | 'ORGANIZER' | 'STAFF' | 'CUSTOMER'))) {
    return { name: 'home' }
  }
  return true
})

export default router
