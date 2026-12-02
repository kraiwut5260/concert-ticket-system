# STAGETICK — Concert Ticket System (Vue 3)

ระบบจำหน่ายบัตรคอนเสิร์ตด้วย **Vue 3 + Vite + Pinia + Vue Router + Tailwind CSS v4**  
ข้อมูลทั้งหมดโหลดจาก **JSON** (`public/data/db.json`) แล้วเก็บ state ใน `localStorage`

## เริ่มต้น

```bash
cd concert-ticket-system
npm install
npm run dev
```

เปิด `http://localhost:5173`

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@concert.th | cust123 |
| Admin | admin@concert.th | admin123 |
| Organizer | organizer@concert.th | org123 |
| Staff | staff@concert.th | staff123 |

Promo codes: `EARLYBIRD10`, `SAVE500`

## Modules

- **Customer** — Banner, search, event detail, seat map, hold, checkout, payment, e-ticket QR
- **Admin** — Dashboard, users, roles, organizers, artists, venues, zones, seats, system config
- **Organizer** — Events, schedules, ticket types/prices, inventory, promotions, bookings/refund
- **Staff** — Check-in, QR scanner (manual), history
- **Reports** — Sales, booking, ticket, payment, check-in

## Business Rules

- BR001 ไม่จองที่นั่งซ้ำ
- BR002 ล็อกที่นั่ง 15 นาที (ตั้งค่าได้)
- BR003 หมดเวลาปล่อยที่นั่ง
- BR004 ออก E-Ticket หลังชำระเงิน
- BR005 QR เข้างานครั้งเดียว
- BR006 Payment webhook (mock)
- BR007 Idempotency key กันจ่ายซ้ำ
- BR008 สูงสุด 6 บัตร/รายการ
- BR009 Refund ตามเงื่อนไข
- BR010 Audit log

## JSON Data

Source of truth: `public/data/db.json`  
Runtime mutations persist to `localStorage` key `concert_ticket_db_v1`  
Reset ได้ที่ Admin → System Configuration
