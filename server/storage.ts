// Storage implementation with Replit Auth support (from javascript_log_in_with_replit blueprint)
import { users, portfolioData, stockPositions, type User, type UpsertUser, type PortfolioData, type InsertPortfolioData, type StockPosition, type InsertStockPosition } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User methods - Required for Replit Auth (from javascript_log_in_with_replit blueprint)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Stripe user methods
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  updateSubscriptionStatus(userId: string, status: string): Promise<User>;
  getUserById(userId: string): Promise<User | null>;
  getUserByStripeSubscription(subscriptionId: string): Promise<User | null>;
  
  // Portfolio data methods
  getPortfolioData(): Promise<PortfolioData[]>;
  createPortfolioData(data: InsertPortfolioData): Promise<PortfolioData>;
  
  // Stock position methods
  getStockPositions(): Promise<StockPosition[]>;
  createStockPosition(data: InsertStockPosition): Promise<StockPosition>;
  deleteAllStockPositions(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations - Required for Replit Auth (from javascript_log_in_with_replit blueprint)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId,
        stripeSubscriptionId,
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateSubscriptionStatus(userId: string, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ subscriptionStatus: status })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getUserById(userId: string): Promise<User | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return user || null;
  }

  async getUserByStripeSubscription(subscriptionId: string): Promise<User | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.stripeSubscriptionId, subscriptionId))
      .limit(1);
    return user || null;
  }

  async getPortfolioData(): Promise<PortfolioData[]> {
    return await db.select().from(portfolioData).orderBy(portfolioData.date);
  }

  async createPortfolioData(data: InsertPortfolioData): Promise<PortfolioData> {
    const [newData] = await db
      .insert(portfolioData)
      .values(data)
      .returning();
    return newData;
  }

  async getStockPositions(): Promise<StockPosition[]> {
    return await db.select().from(stockPositions);
  }

  async createStockPosition(data: InsertStockPosition): Promise<StockPosition> {
    const [position] = await db
      .insert(stockPositions)
      .values(data)
      .returning();
    return position;
  }

  async deleteAllStockPositions(): Promise<void> {
    await db.delete(stockPositions);
  }
}

export const storage = new DatabaseStorage();
