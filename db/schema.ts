import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const players=sqliteTable("players",{
 id:text().primaryKey(), room:text().notNull(), gender:text().notNull(), interests:text().notNull(), course:text().notNull(), slots:text().notNull(), active:integer().notNull(), pair:text(), answers:text(), ready:integer().default(0)
},t=>[index("waiting").on(t.room,t.pair,t.active),index("partners").on(t.pair)]);
export const messages=sqliteTable("messages",{
 id:integer().primaryKey({autoIncrement:true}), pair:text().notNull(), sender:text().notNull(), body:text().notNull(), sent:integer().notNull()
},t=>[index("inbox").on(t.pair,t.id)]);
