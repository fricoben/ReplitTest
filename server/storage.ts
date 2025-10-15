// Storage implementation from javascript_database blueprint
import { users, portfolioData, stockPositions, type User, type InsertUser, type PortfolioData, type InsertPortfolioData, type StockPosition, type InsertStockPosition } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  updateSubscriptionStatus(userId: string, status: string): Promise<User>;
  
  // Portfolio data methods
  getPortfolioData(): Promise<PortfolioData[]>;
  createPortfolioData(data: InsertPortfolioData): Promise<PortfolioData>;
  
  // Stock position methods
  getStockPositions(): Promise<StockPosition[]>;
  createStockPosition(data: InsertStockPosition): Promise<StockPosition>;
  deleteAllStockPositions(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId,
        stripeSubscriptionId,
        // Don't set status to active here - let Stripe webhook handle it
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
