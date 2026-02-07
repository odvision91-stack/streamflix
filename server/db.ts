import { eq, desc, like, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  videos,
  myList,
  watchHistory,
  InsertVideo,
  InsertMyListItem,
  InsertWatchHistoryItem,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============= VÍDEOS =============

export async function getAllVideos() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(videos).orderBy(desc(videos.createdAt));
}

export async function getVideoById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(videos).where(eq(videos.id, id));
  return result[0] || null;
}

export async function searchVideos(query: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(videos).where(like(videos.title, `%${query}%`)).orderBy(desc(videos.createdAt));
}

export async function createVideo(data: InsertVideo) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(videos).values(data);
}

export async function updateVideo(id: number, data: Partial<InsertVideo>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(videos).set(data).where(eq(videos.id, id));
}

export async function deleteVideo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(videos).where(eq(videos.id, id));
}

// ============= MINHA LISTA =============

export async function getMyListVideos(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      driveUrl: videos.driveUrl,
      thumbnailUrl: videos.thumbnailUrl,
      category: videos.category,
      duration: videos.duration,
      views: videos.views,
      createdAt: videos.createdAt,
    })
    .from(myList)
    .innerJoin(videos, eq(myList.videoId, videos.id))
    .where(eq(myList.userId, userId))
    .orderBy(desc(myList.createdAt));
  return result;
}

export async function isVideoInMyList(userId: number, videoId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(myList).where(and(eq(myList.userId, userId), eq(myList.videoId, videoId)));
  return result.length > 0;
}

export async function addToMyList(data: InsertMyListItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(myList).values(data);
}

export async function removeFromMyList(userId: number, videoId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(myList).where(and(eq(myList.userId, userId), eq(myList.videoId, videoId)));
}

// ============= HISTÓRICO =============

export async function getWatchHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: videos.id,
      title: videos.title,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      currentTime: watchHistory.currentTime,
      lastWatched: watchHistory.lastWatched,
    })
    .from(watchHistory)
    .innerJoin(videos, eq(watchHistory.videoId, videos.id))
    .where(and(eq(watchHistory.userId, userId), eq(watchHistory.completed, false)))
    .orderBy(desc(watchHistory.lastWatched))
    .limit(10);
  return result;
}

export async function saveWatchProgress(data: InsertWatchHistoryItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(watchHistory).where(and(eq(watchHistory.userId, data.userId), eq(watchHistory.videoId, data.videoId)));
  if (existing.length > 0) {
    await db.update(watchHistory).set({ currentTime: data.currentTime, completed: data.completed, lastWatched: new Date() }).where(and(eq(watchHistory.userId, data.userId), eq(watchHistory.videoId, data.videoId)));
  } else {
    await db.insert(watchHistory).values(data);
  }
}
