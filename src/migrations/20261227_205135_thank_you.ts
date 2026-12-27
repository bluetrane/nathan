import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`replies\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`window_heading\` text DEFAULT 'Thank you for writing to Nathan' NOT NULL,
  	\`window_text\` text DEFAULT 'It means a great deal to him that you spent time with his work and wanted to know more. He reads every note himself, and he will write back to you personally within 48 hours.' NOT NULL,
  	\`receipt\` integer DEFAULT true,
  	\`email_subject\` text DEFAULT 'Thank you for your note' NOT NULL,
  	\`email_text\` text DEFAULT 'Thank you for writing to me. It means a great deal that you spent time with my work and wanted to know more.
  
  Your note has arrived safely. I read every one myself, and I will write back to you personally within 48 hours.
  
  Warmly,
  Nathan' NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`inquiries\` ADD \`receipt\` text;`)
  await db.run(sql`ALTER TABLE \`commissions\` DROP COLUMN \`thanks\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`replies\`;`)
  await db.run(sql`ALTER TABLE \`commissions\` ADD \`thanks\` text DEFAULT 'Thank you. Nathan will write back to you personally.';`)
  await db.run(sql`ALTER TABLE \`inquiries\` DROP COLUMN \`receipt\`;`)
}
