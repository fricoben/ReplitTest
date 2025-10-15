import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth (from javascript_log_in_with_replit blueprint)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Updated for Replit Auth (from javascript_log_in_with_replit blueprint)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio performance data - tracks historical performance
export const portfolioData = pgTable("portfolio_data", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  date: timestamp("date").notNull(),
  portfolioValue: decimal("portfolio_value", { precision: 12, scale: 2 }).notNull(),
  sp500Value: decimal("sp500_value", { precision: 12, scale: 2 }).notNull(),
  nasdaqValue: decimal("nasdaq_value", { precision: 12, scale: 2 }).notNull(),
});

// Stock positions - current portfolio holdings
export const stockPositions = pgTable("stock_positions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  stockName: text("stock_name").notNull(),
  ticker: text("ticker").notNull(),
  shares: decimal("shares", { precision: 12, scale: 4 }).notNull(),
  avgEntryPrice: decimal("avg_entry_price", { precision: 12, scale: 2 }).notNull(),
  currentPrice: decimal("current_price", { precision: 12, scale: 2 }).notNull(),
});

// Replit Auth types (from javascript_log_in_with_replit blueprint)
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertPortfolioDataSchema = createInsertSchema(portfolioData).omit({
  id: true,
});

export const insertStockPositionSchema = createInsertSchema(stockPositions).omit({
  id: true,
});

export type InsertPortfolioData = z.infer<typeof insertPortfolioDataSchema>;
export type PortfolioData = typeof portfolioData.$inferSelect;
export type InsertStockPosition = z.infer<typeof insertStockPositionSchema>;
export type StockPosition = typeof stockPositions.$inferSelect;
