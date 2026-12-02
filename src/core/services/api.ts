import { DateTime } from 'luxon'
import type {
  Booking,
  BookingDetail,
  BookingSeat,
  CheckInLog,
  Database,
  Event,
  EventZone,
  Payment,
  SeatHold,
  SeatMapSeat,
  Ticket,
  User,
  VenueZone,
} from '@/core/models'
import { getDbSync, loadDb, persist, updateDb } from '@/core/services/json-db'
import { uid } from '@/shared/utils/format'

function setting(key: string, fallback: string) {
  const db = getDbSync()
  return db.systemSettings.find((s) => s.settingKey === key)?.settingValue ?? fallback
}

function audit(userId: string, action: string, entity: string, entityId: string, detail?: string) {
  updateDb((db) => {
    db.auditLogs.unshift({
      auditId: uid('AUD'),
      userId,
      action,
      entity,
      entityId,
      createdAt: new Date().toISOString(),
      detail,
    })
  })
}

function purgeExpiredHolds(db: Database) {
  const now = DateTime.now()
  const expired = db.seatHolds.filter((h) => DateTime.fromISO(h.expiredAt) <= now)
  if (!expired.length) return
  const expiredIds = new Set(expired.map((h) => h.holdId))
  db.seatHolds = db.seatHolds.filter((h) => !expiredIds.has(h.holdId))

  // Expire pending bookings whose holds are gone
  db.bookings.forEach((b) => {
    if (b.bookingStatus === 'PENDING' && b.expiredAt && DateTime.fromISO(b.expiredAt) <= now) {
      b.bookingStatus = 'EXPIRED'
      b.paymentStatus = 'FAILED'
    }
  })
}

export const api = {
  async init() {
    return loadDb()
  },

  // ---------- Auth ----------
  async login(email: string, password: string) {
    await loadDb()
    const db = getDbSync()
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.status === 'ACTIVE',
    )
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
    audit(user.userId, 'LOGIN', 'USER', user.userId)
    const { password: _, ...safe } = user
    return safe
  },

  async register(payload: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone: string
  }) {
    await loadDb()
    const db = getDbSync()
    if (db.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      throw new Error('อีเมลนี้ถูกใช้งานแล้ว')
    }
    const customerId = uid('CUS')
    const userId = uid('USR')
    updateDb((d) => {
      d.customers.push({
        customerId,
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        email: payload.email,
      })
      d.users.push({
        userId,
        email: payload.email,
        password: payload.password,
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        status: 'ACTIVE',
        roleCodes: ['CUSTOMER'],
        customerId,
      })
    })
    audit(userId, 'REGISTER', 'USER', userId)
    return this.login(payload.email, payload.password)
  },

  // ---------- Catalog ----------
  async getBanners() {
    await loadDb()
    return getDbSync()
      .banners.filter((b) => b.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  async getCategories() {
    await loadDb()
    return getDbSync().categories
  },

  async getArtists() {
    await loadDb()
    return getDbSync().artists
  },

  async getArtist(id: string) {
    await loadDb()
    return getDbSync().artists.find((a) => a.artistId === id)
  },

  async saveArtist(artist: Database['artists'][number]) {
    await loadDb()
    updateDb((db) => {
      const idx = db.artists.findIndex((a) => a.artistId === artist.artistId)
      if (idx >= 0) db.artists[idx] = artist
      else db.artists.push(artist)
    })
    return artist
  },

  async getVenues() {
    await loadDb()
    return getDbSync().venues
  },

  async saveVenue(venue: Database['venues'][number]) {
    await loadDb()
    updateDb((db) => {
      const idx = db.venues.findIndex((v) => v.venueId === venue.venueId)
      if (idx >= 0) db.venues[idx] = venue
      else db.venues.push(venue)
    })
    return venue
  },

  async getZones(venueId?: string) {
    await loadDb()
    const zones = getDbSync().venueZones
    return venueId ? zones.filter((z) => z.venueId === venueId) : zones
  },

  async saveZone(zone: VenueZone) {
    await loadDb()
    updateDb((db) => {
      const idx = db.venueZones.findIndex((z) => z.zoneId === zone.zoneId)
      if (idx >= 0) db.venueZones[idx] = zone
      else db.venueZones.push(zone)
    })
    return zone
  },

  async getOrganizers() {
    await loadDb()
    return getDbSync().organizers
  },

  async saveOrganizer(org: Database['organizers'][number]) {
    await loadDb()
    updateDb((db) => {
      const idx = db.organizers.findIndex((o) => o.organizerId === org.organizerId)
      if (idx >= 0) db.organizers[idx] = org
      else db.organizers.push(org)
    })
    return org
  },

  async getUsers() {
    await loadDb()
    return getDbSync().users.map(({ password: _, ...u }) => u)
  },

  async getRoles() {
    await loadDb()
    return getDbSync().roles
  },

  async getEvents(filters?: {
    q?: string
    categoryId?: string
    artistId?: string
    city?: string
    featured?: boolean
    status?: string
  }) {
    await loadDb()
    const db = getDbSync()
    let list = [...db.events]

    if (filters?.status) list = list.filter((e) => e.status === filters.status)
    else list = list.filter((e) => e.status === 'PUBLISHED')

    if (filters?.featured) list = list.filter((e) => e.featured)
    if (filters?.categoryId) list = list.filter((e) => e.categoryId === filters.categoryId)
    if (filters?.artistId) list = list.filter((e) => e.artistIds.includes(filters.artistId!))
    if (filters?.q) {
      const q = filters.q.toLowerCase()
      list = list.filter((e) => {
        const artists = db.artists
          .filter((a) => e.artistIds.includes(a.artistId))
          .map((a) => a.artistName.toLowerCase())
        return e.eventName.toLowerCase().includes(q) || artists.some((n) => n.includes(q))
      })
    }
    if (filters?.city) {
      const scheduleVenueIds = new Set(
        db.schedules.filter((s) => list.some((e) => e.eventId === s.eventId)).map((s) => s.venueId),
      )
      const cityVenueIds = new Set(
        db.venues.filter((v) => v.city === filters.city).map((v) => v.venueId),
      )
      const eventIds = new Set(
        db.schedules
          .filter((s) => cityVenueIds.has(s.venueId) && scheduleVenueIds.has(s.venueId))
          .map((s) => s.eventId),
      )
      list = list.filter((e) => eventIds.has(e.eventId))
    }

    return list
  },

  async getEvent(id: string) {
    await loadDb()
    const db = getDbSync()
    const event = db.events.find((e) => e.eventId === id)
    if (!event) return null
    const schedules = db.schedules.filter((s) => s.eventId === id)
    const artists = db.artists.filter((a) => event.artistIds.includes(a.artistId))
    const organizer = db.organizers.find((o) => o.organizerId === event.organizerId)
    const category = db.categories.find((c) => c.categoryId === event.categoryId)
    return { event, schedules, artists, organizer, category }
  },

  async saveEvent(event: Event) {
    await loadDb()
    updateDb((db) => {
      const idx = db.events.findIndex((e) => e.eventId === event.eventId)
      if (idx >= 0) db.events[idx] = event
      else db.events.push(event)
    })
    return event
  },

  async getSchedules(eventId?: string) {
    await loadDb()
    const list = getDbSync().schedules
    return eventId ? list.filter((s) => s.eventId === eventId) : list
  },

  async saveSchedule(schedule: Database['schedules'][number]) {
    await loadDb()
    updateDb((db) => {
      const idx = db.schedules.findIndex((s) => s.scheduleId === schedule.scheduleId)
      if (idx >= 0) db.schedules[idx] = schedule
      else db.schedules.push(schedule)
    })
    return schedule
  },

  async getEventZones(scheduleId: string) {
    await loadDb()
    const db = getDbSync()
    return db.eventZones
      .filter((ez) => ez.scheduleId === scheduleId)
      .map((ez) => {
        const zone = db.venueZones.find((z) => z.zoneId === ez.zoneId)!
        const inv = db.inventory.find((i) => i.eventZoneId === ez.eventZoneId)
        const ticketType = db.ticketTypes.find((t) => t.ticketTypeId === ez.ticketTypeId)
        return { ...ez, zone, inventory: inv, ticketType }
      })
  },

  async getTicketTypes() {
    await loadDb()
    return getDbSync().ticketTypes
  },

  async getInventory() {
    await loadDb()
    return getDbSync().inventory
  },

  async getPromotions() {
    await loadDb()
    return getDbSync().promotions
  },

  async savePromotion(promo: Database['promotions'][number]) {
    await loadDb()
    updateDb((db) => {
      const idx = db.promotions.findIndex((p) => p.promotionId === promo.promotionId)
      if (idx >= 0) db.promotions[idx] = promo
      else db.promotions.push(promo)
    })
    return promo
  },

  async getSettings() {
    await loadDb()
    return getDbSync().systemSettings
  },

  async saveSetting(key: string, value: string) {
    await loadDb()
    updateDb((db) => {
      const s = db.systemSettings.find((x) => x.settingKey === key)
      if (s) s.settingValue = value
      else db.systemSettings.push({ settingId: uid('SET'), settingKey: key, settingValue: value })
    })
  },

  // ---------- Seat map (BR001, BR002, BR003) ----------
  async getSeatMap(scheduleId: string, sessionId: string, customerId?: string): Promise<{
    seats: SeatMapSeat[]
    zones: Array<EventZone & { zone: VenueZone }>
    holdMinutes: number
    maxTickets: number
  }> {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()
    const eventZones = db.eventZones.filter((ez) => ez.scheduleId === scheduleId)
    const zones = eventZones.map((ez) => ({
      ...ez,
      zone: db.venueZones.find((z) => z.zoneId === ez.zoneId)!,
    }))

    const sold = new Set(
      db.soldSeats.filter((s) => s.scheduleId === scheduleId).map((s) => s.seatId),
    )
    const held = db.seatHolds.filter((h) => h.scheduleId === scheduleId)

    const seats: SeatMapSeat[] = []
    for (const ez of zones) {
      const z = ez.zone
      for (let r = 0; r < z.rows; r++) {
        const row = String.fromCharCode(65 + r)
        for (let c = 1; c <= z.seatsPerRow; c++) {
          const seatNo = String(c).padStart(2, '0')
          const seatId = `${z.zoneId}-${row}-${seatNo}`
          let status: SeatMapSeat['status'] = 'AVAILABLE'
          if (sold.has(seatId)) status = 'SOLD'
          else {
            const hold = held.find((h) => h.seatId === seatId)
            if (hold) {
              if (hold.sessionId === sessionId || (customerId && hold.customerId === customerId)) {
                status = 'SELECTED'
              } else {
                status = 'HELD'
              }
            }
          }
          seats.push({
            seatId,
            zoneId: z.zoneId,
            row,
            seatNo,
            status,
            price: ez.price,
            eventZoneId: ez.eventZoneId,
          })
        }
      }
    }

    return {
      seats,
      zones,
      holdMinutes: Number(setting('SEAT_HOLD_MINUTES', '15')),
      maxTickets: Number(setting('MAX_TICKETS_PER_BOOKING', '6')),
    }
  },

  async holdSeats(payload: {
    scheduleId: string
    seatIds: string[]
    sessionId: string
    customerId: string
  }) {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()
    const maxTickets = Number(setting('SEAT_HOLD_MINUTES', '15'))
    const maxPerBooking = Number(setting('MAX_TICKETS_PER_BOOKING', '6'))
    // BR008
    if (payload.seatIds.length > maxPerBooking) {
      throw new Error(`จองได้สูงสุด ${maxPerBooking} ที่นั่งต่อรายการ`)
    }

    const sold = new Set(
      db.soldSeats.filter((s) => s.scheduleId === payload.scheduleId).map((s) => s.seatId),
    )
    const otherHolds = db.seatHolds.filter(
      (h) => h.scheduleId === payload.scheduleId && h.sessionId !== payload.sessionId,
    )

    for (const seatId of payload.seatIds) {
      // BR001
      if (sold.has(seatId)) throw new Error(`ที่นั่ง ${seatId} ถูกจองแล้ว`)
      if (otherHolds.some((h) => h.seatId === seatId)) {
        throw new Error(`ที่นั่ง ${seatId} ถูกผู้อื่นล็อกอยู่`)
      }
    }

    const minutes = Number(setting('SEAT_HOLD_MINUTES', '15'))
    const expiredAt = DateTime.now().plus({ minutes }).toISO()!

    updateDb((d) => {
      // release previous holds for this session
      d.seatHolds = d.seatHolds.filter(
        (h) => !(h.sessionId === payload.sessionId && h.scheduleId === payload.scheduleId),
      )
      for (const seatId of payload.seatIds) {
        d.seatHolds.push({
          holdId: uid('HLD'),
          scheduleId: payload.scheduleId,
          seatId,
          customerId: payload.customerId,
          expiredAt,
          sessionId: payload.sessionId,
        })
      }
    })

    void maxTickets
    return { expiredAt, holdMinutes: minutes, seatIds: payload.seatIds }
  },

  async releaseHolds(sessionId: string, scheduleId?: string) {
    await loadDb()
    updateDb((db) => {
      db.seatHolds = db.seatHolds.filter((h) => {
        if (h.sessionId !== sessionId) return true
        if (scheduleId && h.scheduleId !== scheduleId) return true
        return false
      })
    })
  },

  // ---------- Booking & Payment ----------
  async createBooking(payload: {
    customerId: string
    scheduleId: string
    sessionId: string
    seatIds: string[]
    promoCode?: string
    userId: string
  }) {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()
    const schedule = db.schedules.find((s) => s.scheduleId === payload.scheduleId)
    if (!schedule) throw new Error('ไม่พบรอบแสดง')

    const holds = db.seatHolds.filter(
      (h) => h.sessionId === payload.sessionId && h.scheduleId === payload.scheduleId,
    )
    if (holds.length !== payload.seatIds.length || !payload.seatIds.every((id) => holds.some((h) => h.seatId === id))) {
      throw new Error('ที่นั่งยังไม่ถูกล็อกหรือหมดเวลาแล้ว')
    }

    const seatMeta = await this.getSeatMap(payload.scheduleId, payload.sessionId, payload.customerId)
    const selected = seatMeta.seats.filter((s) => payload.seatIds.includes(s.seatId))
    const subtotal = selected.reduce((sum, s) => sum + s.price, 0)
    const feePct = Number(setting('SERVICE_FEE_PERCENT', '5'))
    const serviceFee = Math.round(subtotal * (feePct / 100))

    let discount = 0
    let promoCode: string | undefined
    if (payload.promoCode) {
      const promo = db.promotions.find(
        (p) =>
          p.promoCode.toUpperCase() === payload.promoCode!.toUpperCase() &&
          p.status === 'ACTIVE' &&
          p.usedCount < p.maxUsage,
      )
      if (!promo) throw new Error('โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุ')
      discount =
        promo.discountType === 'PERCENT'
          ? Math.round(subtotal * (promo.discountValue / 100))
          : promo.discountValue
      promoCode = promo.promoCode
    }

    const totalAmount = Math.max(0, subtotal + serviceFee - discount)
    const holdMinutes = Number(setting('SEAT_HOLD_MINUTES', '15'))
    const bookingId = uid('BKG')
    const bookingNo = `BK${DateTime.now().toFormat('yyyyMMdd')}${Math.floor(Math.random() * 9000 + 1000)}`
    const expiredAt = DateTime.now().plus({ minutes: holdMinutes }).toISO()!

    const booking: Booking = {
      bookingId,
      bookingNo,
      customerId: payload.customerId,
      scheduleId: payload.scheduleId,
      eventId: schedule.eventId,
      subtotal,
      serviceFee,
      discount,
      totalAmount,
      promoCode,
      bookingStatus: 'PENDING',
      paymentStatus: 'PENDING',
      bookingDate: new Date().toISOString(),
      expiredAt,
    }

    const details: BookingDetail[] = []
    const bookingSeats: BookingSeat[] = []
    const byZone = new Map<string, typeof selected>()
    for (const s of selected) {
      const arr = byZone.get(s.eventZoneId) ?? []
      arr.push(s)
      byZone.set(s.eventZoneId, arr)
      bookingSeats.push({
        bookingSeatId: uid('BKS'),
        bookingId,
        seatId: s.seatId,
        zoneId: s.zoneId,
        eventZoneId: s.eventZoneId,
      })
    }
    for (const [eventZoneId, seats] of byZone) {
      details.push({
        bookingDetailId: uid('BKD'),
        bookingId,
        eventZoneId,
        ticketPriceId: eventZoneId,
        qty: seats.length,
        unitPrice: seats[0].price,
      })
    }

    updateDb((d) => {
      d.bookings.unshift(booking)
      d.bookingDetails.push(...details)
      d.bookingSeats.push(...bookingSeats)
      // refresh hold expiry to match booking
      d.seatHolds.forEach((h) => {
        if (h.sessionId === payload.sessionId && h.scheduleId === payload.scheduleId) {
          h.expiredAt = expiredAt
        }
      })
    })

    audit(payload.userId, 'CREATE_BOOKING', 'BOOKING', bookingId, bookingNo)
    return booking
  },

  async getBooking(id: string) {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()
    const booking = db.bookings.find((b) => b.bookingId === id || b.bookingNo === id)
    if (!booking) return null
    const seats = db.bookingSeats.filter((s) => s.bookingId === booking.bookingId)
    const details = db.bookingDetails.filter((d) => d.bookingId === booking.bookingId)
    const event = db.events.find((e) => e.eventId === booking.eventId)
    const schedule = db.schedules.find((s) => s.scheduleId === booking.scheduleId)
    const venue = schedule ? db.venues.find((v) => v.venueId === schedule.venueId) : undefined
    const payment = db.payments.find((p) => p.bookingId === booking.bookingId)
    const tickets = db.tickets.filter((t) => t.bookingId === booking.bookingId)
    return { booking, seats, details, event, schedule, venue, payment, tickets }
  },

  async getMyBookings(customerId: string) {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()
    return db.bookings
      .filter((b) => b.customerId === customerId)
      .map((b) => ({
        ...b,
        event: db.events.find((e) => e.eventId === b.eventId),
      }))
  },

  async getAllBookings() {
    await loadDb()
    const db = getDbSync()
    return db.bookings.map((b) => ({
      ...b,
      event: db.events.find((e) => e.eventId === b.eventId),
      customer: db.customers.find((c) => c.customerId === b.customerId),
    }))
  },

  // BR006, BR007 + BR004
  async payBooking(payload: {
    bookingId: string
    paymentMethod: Payment['paymentMethod']
    idempotencyKey: string
    userId: string
    cardLast4?: string
  }) {
    await loadDb()
    updateDb((db) => purgeExpiredHolds(db))
    const db = getDbSync()

    // BR007 Idempotency
    const existingTx = db.paymentTransactions.find((t) => t.gatewayRef === `IDEM:${payload.idempotencyKey}`)
    if (existingTx) {
      const existingPay = db.payments.find((p) => p.paymentId === existingTx.paymentId)!
      const booking = db.bookings.find((b) => b.bookingId === existingPay.bookingId)!
      return { payment: existingPay, booking, duplicate: true }
    }

    const booking = db.bookings.find((b) => b.bookingId === payload.bookingId)
    if (!booking) throw new Error('ไม่พบรายการจอง')
    if (booking.bookingStatus === 'EXPIRED') throw new Error('หมดเวลาชำระเงิน ที่นั่งถูกปล่อยแล้ว')
    if (booking.paymentStatus === 'SUCCESS') throw new Error('ชำระเงินแล้ว')

    if (booking.expiredAt && DateTime.fromISO(booking.expiredAt) <= DateTime.now()) {
      updateDb((d) => {
        const b = d.bookings.find((x) => x.bookingId === booking.bookingId)!
        b.bookingStatus = 'EXPIRED'
        b.paymentStatus = 'FAILED'
        d.seatHolds = d.seatHolds.filter((h) => h.scheduleId !== b.scheduleId || !d.bookingSeats.some((bs) => bs.bookingId === b.bookingId && bs.seatId === h.seatId))
      })
      throw new Error('หมดเวลาชำระเงิน ที่นั่งถูกปล่อยแล้ว (BR003)')
    }

    const paymentId = uid('PAY')
    const gatewayRef = `GW${Date.now()}`
    const payment: Payment = {
      paymentId,
      bookingId: booking.bookingId,
      paymentMethod: payload.paymentMethod,
      amount: booking.totalAmount,
      status: 'SUCCESS',
      paidAt: new Date().toISOString(),
      idempotencyKey: payload.idempotencyKey,
    }

    // BR004 Issue e-tickets
    const seats = db.bookingSeats.filter((s) => s.bookingId === booking.bookingId)
    const tickets: Ticket[] = seats.map((s, i) => ({
      ticketId: uid('TKT'),
      bookingId: booking.bookingId,
      ticketNo: `${booking.bookingNo}-${String(i + 1).padStart(2, '0')}`,
      qrToken: `QR-${booking.bookingNo}-${s.seatId}-${Math.random().toString(36).slice(2, 10)}`,
      seatId: s.seatId,
      zoneId: s.zoneId,
      eventId: booking.eventId,
      scheduleId: booking.scheduleId,
      customerId: booking.customerId,
      checkInStatus: 'PENDING',
    }))

    updateDb((d) => {
      d.payments.push(payment)
      d.paymentTransactions.push({
        transactionId: uid('TXN'),
        paymentId,
        gatewayRef,
        rawStatus: 'SUCCESS',
        createdAt: new Date().toISOString(),
      })
      // store idempotency marker
      d.paymentTransactions.push({
        transactionId: uid('TXN'),
        paymentId,
        gatewayRef: `IDEM:${payload.idempotencyKey}`,
        rawStatus: 'IDEMPOTENT',
        createdAt: new Date().toISOString(),
      })

      const b = d.bookings.find((x) => x.bookingId === booking.bookingId)!
      b.bookingStatus = 'CONFIRMED'
      b.paymentStatus = 'SUCCESS'

      // mark seats sold & release holds
      for (const s of seats) {
        d.soldSeats.push({ scheduleId: booking.scheduleId, seatId: s.seatId })
        const inv = d.inventory.find((i) => i.eventZoneId === s.eventZoneId)
        if (inv && inv.availableQty > 0) {
          inv.availableQty -= 1
          inv.soldQty += 1
        }
      }
      d.seatHolds = d.seatHolds.filter(
        (h) => !(h.scheduleId === booking.scheduleId && seats.some((s) => s.seatId === h.seatId)),
      )

      d.tickets.push(...tickets)

      if (booking.promoCode) {
        const promo = d.promotions.find((p) => p.promoCode === booking.promoCode)
        if (promo) {
          promo.usedCount += 1
          d.promotionUsage.push({
            usageId: uid('PRU'),
            promotionId: promo.promotionId,
            customerId: booking.customerId,
            bookingId: booking.bookingId,
          })
        }
      }
    })

    // BR006 webhook simulation
    this.paymentWebhook({ gatewayRef, status: 'SUCCESS' })

    audit(payload.userId, 'PAYMENT_SUCCESS', 'PAYMENT', paymentId, gatewayRef)
    return { payment, booking: getDbSync().bookings.find((b) => b.bookingId === booking.bookingId)!, tickets, duplicate: false }
  },

  paymentWebhook(payload: { gatewayRef: string; status: string }) {
    // mock webhook handler
    updateDb((db) => {
      const tx = db.paymentTransactions.find((t) => t.gatewayRef === payload.gatewayRef)
      if (!tx) return
      tx.rawStatus = payload.status
    })
    return { ok: true }
  },

  // BR009
  async refund(payload: { paymentId: string; reason: string; userId: string }) {
    await loadDb()
    const db = getDbSync()
    const payment = db.payments.find((p) => p.paymentId === payload.paymentId)
    if (!payment || payment.status !== 'SUCCESS') throw new Error('ไม่สามารถคืนเงินได้')
    const booking = db.bookings.find((b) => b.bookingId === payment.bookingId)!
    const schedule = db.schedules.find((s) => s.scheduleId === booking.scheduleId)!
    if (DateTime.fromISO(schedule.startDate) <= DateTime.now().plus({ days: 3 })) {
      throw new Error('คืนเงินได้เฉพาะก่อนวันแสดงอย่างน้อย 3 วัน')
    }

    const refundId = uid('REF')
    updateDb((d) => {
      d.refunds.push({
        refundId,
        paymentId: payment.paymentId,
        refundAmount: payment.amount,
        status: 'APPROVED',
        reason: payload.reason,
        createdAt: new Date().toISOString(),
      })
      const p = d.payments.find((x) => x.paymentId === payment.paymentId)!
      p.status = 'REFUNDED'
      const b = d.bookings.find((x) => x.bookingId === booking.bookingId)!
      b.bookingStatus = 'REFUNDED'
      b.paymentStatus = 'REFUNDED'
      const seats = d.bookingSeats.filter((s) => s.bookingId === booking.bookingId)
      d.soldSeats = d.soldSeats.filter(
        (ss) => !(ss.scheduleId === booking.scheduleId && seats.some((s) => s.seatId === ss.seatId)),
      )
      for (const s of seats) {
        const inv = d.inventory.find((i) => i.eventZoneId === s.eventZoneId)
        if (inv) {
          inv.availableQty += 1
          inv.soldQty = Math.max(0, inv.soldQty - 1)
        }
      }
      d.tickets = d.tickets.filter((t) => t.bookingId !== booking.bookingId)
    })
    audit(payload.userId, 'REFUND', 'REFUND', refundId)
    return getDbSync().refunds.find((r) => r.refundId === refundId)!
  },

  async getMyTickets(customerId: string) {
    await loadDb()
    const db = getDbSync()
    return db.tickets
      .filter((t) => t.customerId === customerId)
      .map((t) => ({
        ...t,
        event: db.events.find((e) => e.eventId === t.eventId),
        schedule: db.schedules.find((s) => s.scheduleId === t.scheduleId),
        booking: db.bookings.find((b) => b.bookingId === t.bookingId),
      }))
  },

  async getTicket(id: string) {
    await loadDb()
    const db = getDbSync()
    const ticket = db.tickets.find((t) => t.ticketId === id || t.ticketNo === id || t.qrToken === id)
    if (!ticket) return null
    return {
      ticket,
      event: db.events.find((e) => e.eventId === ticket.eventId),
      schedule: db.schedules.find((s) => s.scheduleId === ticket.scheduleId),
      venue: (() => {
        const sch = db.schedules.find((s) => s.scheduleId === ticket.scheduleId)
        return sch ? db.venues.find((v) => v.venueId === sch.venueId) : undefined
      })(),
      booking: db.bookings.find((b) => b.bookingId === ticket.bookingId),
      zone: db.venueZones.find((z) => z.zoneId === ticket.zoneId),
    }
  },

  // BR005
  async checkIn(payload: { qrToken: string; staffUserId: string }) {
    await loadDb()
    const db = getDbSync()
    const ticket = db.tickets.find((t) => t.qrToken === payload.qrToken || t.ticketNo === payload.qrToken)
    if (!ticket) {
      const log: CheckInLog = {
        checkinId: uid('CIN'),
        ticketId: 'UNKNOWN',
        checkinDate: new Date().toISOString(),
        staffUserId: payload.staffUserId,
        result: 'INVALID',
      }
      updateDb((d) => d.checkInLogs.unshift(log))
      throw new Error('บัตรไม่ถูกต้อง')
    }
    if (ticket.checkInStatus === 'CHECKED_IN') {
      const log: CheckInLog = {
        checkinId: uid('CIN'),
        ticketId: ticket.ticketId,
        checkinDate: new Date().toISOString(),
        staffUserId: payload.staffUserId,
        result: 'ALREADY_USED',
      }
      updateDb((d) => d.checkInLogs.unshift(log))
      throw new Error('QR Code นี้ถูกใช้เข้างานแล้ว (BR005)')
    }

    updateDb((d) => {
      const t = d.tickets.find((x) => x.ticketId === ticket.ticketId)!
      t.checkInStatus = 'CHECKED_IN'
      d.checkInLogs.unshift({
        checkinId: uid('CIN'),
        ticketId: ticket.ticketId,
        checkinDate: new Date().toISOString(),
        staffUserId: payload.staffUserId,
        result: 'SUCCESS',
      })
    })
    audit(payload.staffUserId, 'CHECK_IN', 'TICKET', ticket.ticketId)
    return this.getTicket(ticket.ticketId)
  },

  async getCheckInHistory() {
    await loadDb()
    const db = getDbSync()
    return db.checkInLogs.map((l) => ({
      ...l,
      ticket: db.tickets.find((t) => t.ticketId === l.ticketId),
    }))
  },

  // ---------- Reports ----------
  async reportSales() {
    await loadDb()
    const db = getDbSync()
    const confirmed = db.bookings.filter((b) => b.paymentStatus === 'SUCCESS')
    const byEvent = new Map<string, { eventId: string; eventName: string; amount: number; tickets: number }>()
    for (const b of confirmed) {
      const event = db.events.find((e) => e.eventId === b.eventId)
      const cur = byEvent.get(b.eventId) ?? {
        eventId: b.eventId,
        eventName: event?.eventName ?? b.eventId,
        amount: 0,
        tickets: 0,
      }
      cur.amount += b.totalAmount
      cur.tickets += db.tickets.filter((t) => t.bookingId === b.bookingId).length
      byEvent.set(b.eventId, cur)
    }
    return {
      totalSales: confirmed.reduce((s, b) => s + b.totalAmount, 0),
      totalBookings: confirmed.length,
      totalTickets: db.tickets.length,
      byEvent: [...byEvent.values()],
    }
  },

  async reportBookings() {
    await loadDb()
    const db = getDbSync()
    const statuses = ['PENDING', 'CONFIRMED', 'EXPIRED', 'CANCELLED', 'REFUNDED'] as const
    return statuses.map((status) => ({
      status,
      count: db.bookings.filter((b) => b.bookingStatus === status).length,
    }))
  },

  async reportPayments() {
    await loadDb()
    const db = getDbSync()
    return {
      success: db.payments.filter((p) => p.status === 'SUCCESS').length,
      failed: db.payments.filter((p) => p.status === 'FAILED').length,
      refunded: db.payments.filter((p) => p.status === 'REFUNDED').length,
      byMethod: ['QR', 'CREDIT_CARD', 'DEBIT_CARD'].map((m) => ({
        method: m,
        amount: db.payments
          .filter((p) => p.paymentMethod === m && p.status === 'SUCCESS')
          .reduce((s, p) => s + p.amount, 0),
        count: db.payments.filter((p) => p.paymentMethod === m && p.status === 'SUCCESS').length,
      })),
    }
  },

  async reportCheckIn() {
    await loadDb()
    const db = getDbSync()
    return {
      totalTickets: db.tickets.length,
      checkedIn: db.tickets.filter((t) => t.checkInStatus === 'CHECKED_IN').length,
      pending: db.tickets.filter((t) => t.checkInStatus === 'PENDING').length,
      logs: db.checkInLogs.slice(0, 50),
    }
  },

  async reportTickets() {
    await loadDb()
    const db = getDbSync()
    return db.inventory.map((inv) => {
      const ez = db.eventZones.find((e) => e.eventZoneId === inv.eventZoneId)
      const zone = ez ? db.venueZones.find((z) => z.zoneId === ez.zoneId) : undefined
      const schedule = ez ? db.schedules.find((s) => s.scheduleId === ez.scheduleId) : undefined
      const event = schedule ? db.events.find((e) => e.eventId === schedule.eventId) : undefined
      return {
        ...inv,
        zoneName: zone?.zoneName,
        eventName: event?.eventName,
        scheduleId: schedule?.scheduleId,
      }
    })
  },

  async dashboardStats() {
    await loadDb()
    const sales = await this.reportSales()
    const checkIn = await this.reportCheckIn()
    const db = getDbSync()
    return {
      ...sales,
      users: db.users.length,
      events: db.events.filter((e) => e.status === 'PUBLISHED').length,
      checkInRate: checkIn.totalTickets
        ? Math.round((checkIn.checkedIn / checkIn.totalTickets) * 100)
        : 0,
      recentBookings: db.bookings.slice(0, 8),
      auditLogs: db.auditLogs.slice(0, 10),
    }
  },

  async getAuditLogs() {
    await loadDb()
    return getDbSync().auditLogs
  },

  async exportDb() {
    await loadDb()
    return getDbSync()
  },

  reset() {
    localStorage.removeItem('concert_ticket_db_v1')
    persist()
  },
}

export type SafeUser = Omit<User, 'password'>
export type SeatHoldInfo = SeatHold
