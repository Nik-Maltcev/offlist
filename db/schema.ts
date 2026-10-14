import {sqliteTable,text,integer,real,index,primaryKey} from 'drizzle-orm/sqlite-core';
export const searches=sqliteTable('searches',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),fingerprint:text('fingerprint').notNull(),role:text('role').notNull(),
 inputJson:text('input_json').notNull(),planJson:text('plan_json').notNull(),job:text('job').notNull().default(''),status:text('status').notNull(),
 processed:integer('processed').notNull().default(0),total:integer('total').notNull().default(0),costUsd:real('cost_usd').notNull().default(0),
 tokens:integer('tokens').notNull().default(0),warning:text('warning').notNull().default(''),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull()
},table=>[index('searches_owner_recent').on(table.userId,table.createdAt),index('searches_fingerprint').on(table.userId,table.fingerprint)]);
export const searchPosts=sqliteTable('search_posts',{
 searchId:text('search_id').notNull().references(()=>searches.id),postId:text('post_id').notNull(),postJson:text('post_json').notNull(),ordinal:integer('ordinal').notNull(),
 eligible:integer('eligible').notNull(),score:integer('score').notNull(),postedAt:integer('posted_at').notNull()
},table=>[primaryKey({columns:[table.searchId,table.postId]}),index('search_posts_rank').on(table.searchId,table.eligible,table.score,table.postedAt)]);
export const checkouts=sqliteTable('checkouts',{
 sessionId:text('session_id').primaryKey(),searchId:text('search_id').notNull().references(()=>searches.id),userId:text('user_id').notNull(),
 status:text('status').notNull().default('pending'),createdAt:integer('created_at').notNull(),verifiedAt:integer('verified_at')
},table=>[index('checkouts_owner_search').on(table.userId,table.searchId)]);
export const authorContacts=sqliteTable('author_contacts',{
 profileUrl:text('profile_url').notNull(),provider:text('provider').notNull(),status:text('status').notNull(),requestId:text('request_id').notNull(),
 runId:text('run_id').notNull().default(''),resultJson:text('result_json').notNull().default('[]'),error:text('error').notNull().default(''),
 costUsd:real('cost_usd').notNull().default(0),credits:integer('credits').notNull().default(0),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull(),expiresAt:integer('expires_at').notNull().default(0)
},table=>[primaryKey({columns:[table.profileUrl,table.provider]})]);
