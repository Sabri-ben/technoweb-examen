import {
  pgTable,
  serial,
  text,
  numeric,
  date,
  timestamp,
  integer,
  boolean,
  unique,
} from "drizzle-orm/pg-core"

// TABLE DES VOYAGES

export const tripsTable = pgTable("trips", {
  id: serial().primaryKey(),

  destination: text().notNull(),
  country: text().notNull(),
  description: text().notNull(),

  price: numeric({
    precision: 10,
    scale: 2,
  }).notNull(),

  departureDate: date().notNull(),
  returnDate: date().notNull(),

  adults: integer().default(2).notNull(),
  children: integer().default(0).notNull(),
  rooms: integer().default(1).notNull(),

  breakfast: boolean().default(false).notNull(),

  createdAt: timestamp().defaultNow().notNull(),
})

// TABLE DES UTILISATEURS

export const usersTable = pgTable("users", {
  id: serial().primaryKey(),

  name: text().notNull(),

  email: text().notNull().unique(),

  passwordHash: text().notNull(),

  role: text({
    enum: ["client", "admin"],
  })
    .default("client")
    .notNull(),

  createdAt: timestamp().defaultNow().notNull(),
})

// TABLE DES SESSIONS

export const sessionsTable = pgTable("sessions", {
  id: serial().primaryKey(),

  userId: integer()
    .notNull()
    .references(() => usersTable.id, {
      onDelete: "cascade",
    }),

  tokenHash: text().notNull().unique(),

  expiresAt: timestamp().notNull(),

  createdAt: timestamp().defaultNow().notNull(),
})

// TABLE DES RESERVATIONS

export const reservationsTable = pgTable(
  "reservations",
  {
    id: serial().primaryKey(),

    userId: integer()
      .notNull()
      .references(() => usersTable.id, {
        onDelete: "cascade",
      }),

    tripId: integer()
      .notNull()
      .references(() => tripsTable.id, {
        onDelete: "restrict",
      }),

    status: text({
      enum: ["confirmed", "cancelled"],
    })
      .default("confirmed")
      .notNull(),

    createdAt: timestamp().defaultNow().notNull(),
  },
  (table) => [unique().on(table.userId, table.tripId)],
)
