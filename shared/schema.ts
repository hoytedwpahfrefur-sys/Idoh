import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Discord Bot Vault Schema
export const vaultAccountSchema = z.object({
  discordUserId: z.string(),
  accountId: z.string(),
  passwordHash: z.string(),
  balance: z.number().default(0),
  createdAt: z.string(),
  needsPasswordSetup: z.boolean().default(false),
});

export const createVaultAccountSchema = z.object({
  discordUserId: z.string(),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

export type VaultAccount = z.infer<typeof vaultAccountSchema>;
export type CreateVaultAccount = z.infer<typeof createVaultAccountSchema>;
