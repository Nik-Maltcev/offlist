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
export const boardPosts=sqliteTable('board_posts',{
 userId:text('user_id').notNull(),postId:text('post_id').notNull(),searchId:text('search_id').notNull().default(''),
 role:text('role').notNull().default(''),source:text('source').notNull().default('linkedin'),postJson:text('post_json').notNull(),
 mode:text('mode').notNull().default('jobs'),
 status:text('status').notNull().default('new'),note:text('note').notNull().default(''),priority:integer('priority').notNull().default(0),
 isHiring:integer('is_hiring').notNull().default(0),score:integer('score').notNull().default(0),postedAt:integer('posted_at').notNull().default(0),
 manual:integer('manual').notNull().default(0),firstSeenAt:integer('first_seen_at').notNull(),updatedAt:integer('updated_at').notNull()
},table=>[primaryKey({columns:[table.userId,table.postId]}),index('board_posts_owner_status').on(table.userId,table.status,table.priority,table.postedAt),index('board_posts_owner_mode').on(table.userId,table.mode,table.status,table.priority,table.postedAt)]);
export const boardViews=sqliteTable('board_views',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),name:text('name').notNull(),filtersJson:text('filters_json').notNull(),mode:text('mode').notNull().default('jobs'),createdAt:integer('created_at').notNull()
},table=>[index('board_views_owner').on(table.userId,table.createdAt)]);
export const accessGrants=sqliteTable('access_grants',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),plan:text('plan').notNull(),status:text('status').notNull(),
 roleScope:text('role_scope').notNull().default('[]'),source:text('source').notNull(),referenceId:text('reference_id').notNull().default(''),mode:text('mode').notNull().default(''),
 startedAt:integer('started_at').notNull(),expiresAt:integer('expires_at').notNull(),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull()
},table=>[index('access_grants_owner').on(table.userId,table.status,table.expiresAt),index('access_grants_reference').on(table.source,table.referenceId)]);
export const digestState=sqliteTable('digest_state',{
 userId:text('user_id').primaryKey(),email:text('email').notNull().default(''),locale:text('locale').notNull().default('en-ca'),lastSentAt:integer('last_sent_at').notNull().default(0)
});
