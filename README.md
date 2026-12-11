# Turnero para barberías · Demo

> **Portfolio demo.** Fictional business and data. Payments and WhatsApp messages are simulated. Built to run locally only.
> *Demo de portafolio: negocio y datos ficticios, pagos y WhatsApp simulados, pensada para correr en local.*

Online booking system for a barbershop, with a customer flow and an admin panel. I built it as an interactive demo for a sales pitch at [JJ Soluciones Digitales](https://github.com/JJSolucionesDigitales). The business, *Barbería Norte*, is fictional.

![Booking flow](docs/capturas/reserva.png)

## What it does

**Customers** book in five steps: service → barber (or "any available") → date and time from real availability → contact details → simulated payment. They get a booking code and a (simulated) WhatsApp confirmation.

**The owner** uses `/admin` to see the day's bookings, revenue from paid bookings and each booking's status. From there they can cancel bookings and manage barbers, services and business settings.

![Admin panel](docs/capturas/panel.png)

## Stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · API routes for availability, bookings, settings and a simulated payment webhook.

Data lives in a local `data.json`, which is generated with fictional data on first run and ignored by Git. `src/lib/db.ts` has an alternative SQLite implementation that the current routes don't use.

## Run it locally

Requires Node 22 (`.nvmrc`).

```bash
npm ci
npm run dev
```

Open http://localhost:3000 for the booking flow and http://localhost:3000/admin for the panel. To start over with fresh demo data, delete `data.json`.

## Demo limits

- The admin panel has **no authentication**: keep it on your machine.
- Payments and WhatsApp messages are simulated; nothing is sent to external services.
- It needs a Node server with writable disk, so it isn't set up for static hosting.

---

Javier Ruiz Notari · [LinkedIn](https://www.linkedin.com/in/javiiruiz/) · Córdoba, Argentina
