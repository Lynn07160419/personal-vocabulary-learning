import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
// Owner-private publication is enforced at the Sites dispatcher before these handlers run.
export const owner=sqliteTable('owner',{key:integer('key').primaryKey(),userId:text('user_id').notNull()});
export const notebook=sqliteTable('notebook',{userId:text('user_id').primaryKey(),revision:integer('revision').notNull(),payload:text('payload').notNull()});
