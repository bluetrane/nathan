import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_blocks_steps_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home_blocks_steps\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_steps_order_idx\` ON \`home_blocks_steps_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_steps_parent_id_idx\` ON \`home_blocks_steps_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_blocks_drawings\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`image_id\` integer,
  	\`link_label\` text DEFAULT 'See ink and watercolor',
  	\`block_name\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_blocks_drawings_order_idx\` ON \`home_blocks_drawings\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_drawings_parent_id_idx\` ON \`home_blocks_drawings\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_drawings_path_idx\` ON \`home_blocks_drawings\` (\`_path\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_drawings_image_idx\` ON \`home_blocks_drawings\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`commissions_finishing_options\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`text\` text,
  	\`price\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`commissions\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`commissions_finishing_options_order_idx\` ON \`commissions_finishing_options\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`commissions_finishing_options_parent_id_idx\` ON \`commissions_finishing_options\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`drawings_kinds\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`text\` text,
  	\`price\` text,
  	\`image_id\` integer,
  	\`hidden\` integer DEFAULT false,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`drawings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`drawings_kinds_order_idx\` ON \`drawings_kinds\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`drawings_kinds_parent_id_idx\` ON \`drawings_kinds\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`drawings_kinds_image_idx\` ON \`drawings_kinds\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`drawings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`ask_heading\` text,
  	\`ask_text\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`paintings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`series_heading\` text,
  	\`series_text\` text,
  	\`ask_heading\` text,
  	\`ask_text\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_url\` text;`)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_width\` numeric;`)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_height\` numeric;`)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_mime_type\` text;`)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_filesize\` numeric;`)
  await db.run(sql`ALTER TABLE \`media\` ADD \`sizes_wall_filename\` text;`)
  await db.run(sql`CREATE INDEX \`media_sizes_wall_sizes_wall_filename_idx\` ON \`media\` (\`sizes_wall_filename\`);`)
  await db.run(sql`ALTER TABLE \`inquiries\` ADD \`emailed\` text;`)
  await db.run(sql`ALTER TABLE \`inquiries\` ADD \`about\` text DEFAULT 'portrait';`)
  await db.run(sql`ALTER TABLE \`home_blocks_steps\` ADD \`image_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`home_blocks_steps\` ADD \`link_label\` text DEFAULT 'How a commission works';`)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_image_idx\` ON \`home_blocks_steps\` (\`image_id\`);`)
  await db.run(sql`ALTER TABLE \`home_blocks_gallery\` ADD \`link_label\` text;`)
  await db.run(sql`ALTER TABLE \`commissions\` ADD \`image_caption\` text;`)
  await db.run(sql`ALTER TABLE \`commissions\` ADD \`finishing_heading\` text;`)
  await db.run(sql`ALTER TABLE \`commissions\` ADD \`finishing_text\` text;`)
  await db.run(sql`ALTER TABLE \`commissions\` ADD \`finishing_note\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_blocks_steps_steps\`;`)
  await db.run(sql`DROP TABLE \`home_blocks_drawings\`;`)
  await db.run(sql`DROP TABLE \`commissions_finishing_options\`;`)
  await db.run(sql`DROP TABLE \`drawings_kinds\`;`)
  await db.run(sql`DROP TABLE \`drawings\`;`)
  await db.run(sql`DROP TABLE \`paintings\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_home_blocks_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home_blocks_steps\`("_order", "_parent_id", "_path", "id", "heading", "text", "block_name") SELECT "_order", "_parent_id", "_path", "id", "heading", "text", "block_name" FROM \`home_blocks_steps\`;`)
  await db.run(sql`DROP TABLE \`home_blocks_steps\`;`)
  await db.run(sql`ALTER TABLE \`__new_home_blocks_steps\` RENAME TO \`home_blocks_steps\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_order_idx\` ON \`home_blocks_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_parent_id_idx\` ON \`home_blocks_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_blocks_steps_path_idx\` ON \`home_blocks_steps\` (\`_path\`);`)
  await db.run(sql`DROP INDEX \`media_sizes_wall_sizes_wall_filename_idx\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_url\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_width\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_height\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_mime_type\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_filesize\`;`)
  await db.run(sql`ALTER TABLE \`media\` DROP COLUMN \`sizes_wall_filename\`;`)
  await db.run(sql`ALTER TABLE \`inquiries\` DROP COLUMN \`emailed\`;`)
  await db.run(sql`ALTER TABLE \`inquiries\` DROP COLUMN \`about\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks_gallery\` DROP COLUMN \`link_label\`;`)
  await db.run(sql`ALTER TABLE \`commissions\` DROP COLUMN \`image_caption\`;`)
  await db.run(sql`ALTER TABLE \`commissions\` DROP COLUMN \`finishing_heading\`;`)
  await db.run(sql`ALTER TABLE \`commissions\` DROP COLUMN \`finishing_text\`;`)
  await db.run(sql`ALTER TABLE \`commissions\` DROP COLUMN \`finishing_note\`;`)
}
