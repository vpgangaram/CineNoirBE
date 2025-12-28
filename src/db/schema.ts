import { pgTable, serial, text, integer, jsonb, timestamp } from 'drizzle-orm/pg-core';

export const analyses = pgTable('analyses', {
    id: serial('id').primaryKey(),
    tmdbId: integer('tmdb_id').notNull(),
    mediaType: text('media_type').notNull(), // 'movie' or 'tv'
    title: text('title').notNull(),
    data: jsonb('data').notNull(), // Stores the full AI JSON result
    createdAt: timestamp('created_at').defaultNow(),
});