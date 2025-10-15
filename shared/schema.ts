import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User table with authentication and Stripe fields
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"), // active, canceled, etc
  createdAt: timestamp("created_at").defaultNow().notNull(),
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

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertPortfolioDataSchema = createInsertSchema(portfolioData).omit({
  id: true,
});

export const insertStockPositionSchema = createInsertSchema(stockPositions).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPortfolioData = z.infer<typeof insertPortfolioDataSchema>;
export type PortfolioData = typeof portfolioData.$inferSelect;
export type InsertStockPosition = z.infer<typeof insertStockPositionSchema>;
export type StockPosition = typeof stockPositions.$inferSelect;
