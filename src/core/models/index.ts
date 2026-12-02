export type RoleCode = 'ADMIN' | 'ORGANIZER' | 'STAFF' | 'CUSTOMER'
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED'
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'
export type SeatStatus = 'AVAILABLE' | 'SELECTED' | 'HELD' | 'SOLD' | 'DISABLED'
export type CheckInStatus = 'PENDING' | 'CHECKED_IN'

export interface User {
  userId: string
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
  status: string
  roleCodes: RoleCode[]
  customerId?: string
}

export interface Role {
  roleId: string
  roleCode: RoleCode
  roleName: string
}

export interface Customer {
  customerId: string
  firstName: string
  lastName: string
  phone: string
  email: string
}

export interface Organizer {
  organizerId: string
  organizerName: string
  taxId: string
  contactEmail: string
  phone: string
}

export interface Artist {
  artistId: string
  artistName: string
  description: string
  genre: string
  imageUrl: string
}

export interface Venue {
  venueId: string
  venueName: string
  address: string
  city: string
  capacity: number
}

export interface VenueZone {
  zoneId: string
  venueId: string
  zoneName: string
  color: string
  rows: number
  seatsPerRow: number
}

export interface Category {
  categoryId: string
  name: string
  slug: string
}

export interface Banner {
  bannerId: string
  title: string
  subtitle: string
  imageUrl: string
  eventId: string
  active: boolean
  sortOrder: number
}

export interface Event {
  eventId: string
  eventCode: string
  eventName: string
  description: string
  organizerId: string
  categoryId: string
  artistIds: string[]
  bannerUrl: string
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED'
  featured: boolean
  terms: string
  minPrice: number
  maxPrice: number
}

export interface Schedule {
  scheduleId: string
  eventId: string
  venueId: string
  startDate: string
  endDate: string
  doorsOpen: string
  status: string
}

export interface TicketType {
  ticketTypeId: string
  typeCode: string
  typeName: string
}

export interface EventZone {
  eventZoneId: string
  scheduleId: string
  zoneId: string
  ticketTypeId: string
  price: number
}

export interface Inventory {
  inventoryId: string
  eventZoneId: string
  totalQty: number
  availableQty: number
  soldQty: number
}

export interface Promotion {
  promotionId: string
  promoCode: string
  discountType: 'PERCENT' | 'FIXED'
  discountValue: number
  maxUsage: number
  usedCount: number
  validFrom: string
  validTo: string
  status: string
  description: string
}

export interface SystemSetting {
  settingId: string
  settingKey: string
  settingValue: string
}

export interface SeatHold {
  holdId: string
  scheduleId: string
  seatId: string
  customerId: string
  expiredAt: string
  sessionId: string
}

export interface Booking {
  bookingId: string
  bookingNo: string
  customerId: string
  scheduleId: string
  eventId: string
  subtotal: number
  serviceFee: number
  discount: number
  totalAmount: number
  promoCode?: string
  bookingStatus: BookingStatus
  paymentStatus: PaymentStatus
  bookingDate: string
  expiredAt?: string
}

export interface BookingDetail {
  bookingDetailId: string
  bookingId: string
  eventZoneId: string
  ticketPriceId: string
  qty: number
  unitPrice: number
}

export interface BookingSeat {
  bookingSeatId: string
  bookingId: string
  seatId: string
  zoneId: string
  eventZoneId: string
}

export interface Payment {
  paymentId: string
  bookingId: string
  paymentMethod: 'QR' | 'CREDIT_CARD' | 'DEBIT_CARD'
  amount: number
  status: PaymentStatus
  paidAt?: string
  idempotencyKey: string
}

export interface PaymentTransaction {
  transactionId: string
  paymentId: string
  gatewayRef: string
  rawStatus: string
  createdAt: string
}

export interface Ticket {
  ticketId: string
  bookingId: string
  ticketNo: string
  qrToken: string
  seatId: string
  zoneId: string
  eventId: string
  scheduleId: string
  customerId: string
  checkInStatus: CheckInStatus
}

export interface Refund {
  refundId: string
  paymentId: string
  refundAmount: number
  status: string
  reason: string
  createdAt: string
}

export interface CheckInLog {
  checkinId: string
  ticketId: string
  checkinDate: string
  staffUserId: string
  result: 'SUCCESS' | 'ALREADY_USED' | 'INVALID'
}

export interface AuditLog {
  auditId: string
  userId: string
  action: string
  entity: string
  entityId: string
  createdAt: string
  detail?: string
}

export interface SoldSeat {
  scheduleId: string
  seatId: string
}

export interface SeatMapSeat {
  seatId: string
  zoneId: string
  row: string
  seatNo: string
  status: SeatStatus
  price: number
  eventZoneId: string
}

export interface Database {
  users: User[]
  roles: Role[]
  customers: Customer[]
  organizers: Organizer[]
  artists: Artist[]
  venues: Venue[]
  venueZones: VenueZone[]
  categories: Category[]
  banners: Banner[]
  events: Event[]
  schedules: Schedule[]
  ticketTypes: TicketType[]
  eventZones: EventZone[]
  inventory: Inventory[]
  promotions: Promotion[]
  systemSettings: SystemSetting[]
  bookings: Booking[]
  bookingDetails: BookingDetail[]
  bookingSeats: BookingSeat[]
  seatHolds: SeatHold[]
  payments: Payment[]
  paymentTransactions: PaymentTransaction[]
  tickets: Ticket[]
  refunds: Refund[]
  promotionUsage: Array<{
    usageId: string
    promotionId: string
    customerId: string
    bookingId: string
  }>
  checkInLogs: CheckInLog[]
  auditLogs: AuditLog[]
  notifications: Array<{
    notificationId: string
    userId: string
    message: string
    status: string
  }>
  reviews: Array<{
    reviewId: string
    customerId: string
    eventId: string
    rating: number
  }>
  soldSeats: SoldSeat[]
}
