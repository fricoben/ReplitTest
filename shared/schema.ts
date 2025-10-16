import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User storage table with email/password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
  createdAt: timestamp("created_at").defaultNow(),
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
  investedCapital: decimal("invested_capital", { precision: 12, scale: 2 }).notNull(),
  currentValue: decimal("current_value", { precision: 12, scale: 2 }).notNull(),
  unrealizedGain: decimal("unrealized_gain", { precision: 12, scale: 2 }).notNull(),
  unrealizedGainPercent: decimal("unrealized_gain_percent", { precision: 12, scale: 2 }).notNull(),
});

// User types
export type User = typeof users.$inferSelect;
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;

// Portfolio types
export const insertPortfolioDataSchema = createInsertSchema(portfolioData).omit({
  id: true,
});
export type InsertPortfolioData = z.infer<typeof insertPortfolioDataSchema>;
export type PortfolioData = typeof portfolioData.$inferSelect;

// Stock position types
export const insertStockPositionSchema = createInsertSchema(stockPositions).omit({
  id: true,
});
export type InsertStockPosition = z.infer<typeof insertStockPositionSchema>;
export type StockPosition = typeof stockPositions.$inferSelect;
