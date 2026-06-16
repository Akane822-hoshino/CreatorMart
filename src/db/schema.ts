// src/db/schema.ts
import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  username: text('username').notNull(),
  email: text('email').notNull(),
  isOwner: boolean('is_owner').default(false),
  isAdmin: boolean('is_admin').default(false),
  whatsapp: text('whatsapp'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const sellers = pgTable('sellers', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Links to user
  storeName: text('store_name').notNull(),
  status: text('status').default('Menunggu Persetujuan'), // Menunggu Persetujuan, Disetujui, Ditolak
  whatsapp: text('whatsapp'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  status: text('status').default('Tertunda'), // Tertunda, Diproses, Selesai, Berhasil
  createdAt: timestamp('created_at').defaultNow(),
});

export const presets = pgTable('presets', {
  id: serial('id').primaryKey(),
  sellerId: integer('seller_id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  thumbnailUrl: text('thumbnail_url'),
  videoUrl: text('video_url'),
  price: integer('price').notNull(),
  rating: integer('rating').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const requestEdits = pgTable('request_edits', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  sellerId: integer('seller_id').notNull(),
  title: text('title').notNull(),
  status: text('status').default('Menunggu'), // Menunggu, Diterima, Diproses, Selesai, Ditolak
  createdAt: timestamp('created_at').defaultNow(),
});

export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  sellerId: integer('seller_id').notNull(),
  status: text('status').default('Aktif'), // Aktif, Expired
  endDate: timestamp('end_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
