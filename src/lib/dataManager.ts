import { connectToDatabase } from "./db";
import { NoticeModel, GalleryModel, FacultyModel, ContactModel } from "./models";
import { defaultNotices } from "./data/notices";
import { defaultFaculty } from "./data/faculty";
import { defaultGallery } from "./data/gallery";
import { defaultFacilities } from "./data/facilities";
import { Notice, Faculty, GalleryItem, Facility, ContactInquiry } from "@/types";
import { deleteCloudinaryAsset } from "./cloudinary";

interface DBNotice {
  _id: { toString(): string };
  title: string;
  description: string;
  date: string;
  category: string;
  isImportant?: boolean;
  importanceColor?: "blue" | "red" | "amber" | "green" | "purple";
  attachmentUrl?: string;
}

interface DBFaculty {
  _id: { toString(): string };
  name: string;
  subject: string;
  qualification?: string;
  experience?: string;
  imageUrl?: string;
  order?: number;
}

interface DBGalleryItem {
  _id: { toString(): string };
  imageUrl: string;
  sourceUrl?: string;
  category: string;
  title: string;
  uploadedAt: string;
}

const CACHE_TTL_MS = 30 * 1000; // 30 seconds TTL so serverless instances stay fresh

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

let cachedNotices: CacheEntry<Notice[]> | null = null;
let cachedFaculty: CacheEntry<Faculty[]> | null = null;
let cachedGallery: CacheEntry<GalleryItem[]> | null = null;
let isSeeded = false;

function readCache<T>(entry: CacheEntry<T> | null): T | null {
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) return null;
  return entry.data;
}

function writeCache<T>(data: T): CacheEntry<T> {
  return { data, expiresAt: Date.now() + CACHE_TTL_MS };
}

async function isDbConnected(): Promise<boolean> {
  try {
    const conn = await connectToDatabase();
    return conn !== null;
  } catch (err) {
    console.warn("Database connection failed. Falling back to local static data.");
    console.error("Database connection error details:", err);
    return false;
  }
}

async function ensureDbSeeded() {
  if (isSeeded) return;
  try {
    const noticesCount = await NoticeModel.countDocuments();
    if (noticesCount === 0 && defaultNotices.length > 0) {
      await NoticeModel.insertMany(defaultNotices);
    }

    const facultyCount = await FacultyModel.countDocuments();
    if (facultyCount === 0 && defaultFaculty.length > 0) {
      await FacultyModel.insertMany(defaultFaculty);
    }

    const galleryCount = await GalleryModel.countDocuments();
    if (galleryCount === 0 && defaultGallery.length > 0) {
      await GalleryModel.insertMany(defaultGallery);
    }
    isSeeded = true;
  } catch (err) {
    console.error("Error seeding database:", err);
  }
}

export async function getNotices(): Promise<Notice[]> {
  const fresh = readCache(cachedNotices);
  if (fresh) return fresh;

  if (await isDbConnected()) {
    try {
      await ensureDbSeeded();
      const rawNotices = (await NoticeModel.find({})
        .sort({ isImportant: -1, date: -1 })
        .lean()) as unknown as DBNotice[];
      const mapped = rawNotices.map((n: DBNotice) => ({
        id: n._id.toString(),
        title: n.title,
        description: n.description,
        date: n.date,
        category: n.category,
        isImportant: !!n.isImportant,
        importanceColor: n.importanceColor || "blue",
        attachmentUrl: n.attachmentUrl || "",
      }));
      cachedNotices = writeCache(mapped);
      return mapped;
    } catch (err) {
      console.error("Failed to fetch notices from database, using static fallback:", err);
    }
  }
  return [...defaultNotices].sort((a, b) => {
    if (a.isImportant && !b.isImportant) return -1;
    if (!a.isImportant && b.isImportant) return 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

export async function getFaculty(): Promise<Faculty[]> {
  const fresh = readCache(cachedFaculty);
  if (fresh) return fresh;

  if (await isDbConnected()) {
    try {
      await ensureDbSeeded();
      const rawFaculty = (await FacultyModel.find({})
        .sort({ order: 1, name: 1 })
        .lean()) as unknown as DBFaculty[];
      const mapped = rawFaculty.map((f: DBFaculty) => ({
        id: f._id.toString(),
        name: f.name,
        subject: f.subject,
        qualification: f.qualification || "",
        experience: f.experience || "",
        imageUrl: f.imageUrl || "",
        order: f.order || 99,
      }));
      cachedFaculty = writeCache(mapped);
      return mapped;
    } catch (err) {
      console.error("Failed to fetch faculty from database, using static fallback:", err);
    }
  }
  return [...defaultFaculty].sort((a, b) => (a.order || 99) - (b.order || 99));
}

export async function getGallery(): Promise<GalleryItem[]> {
  const fresh = readCache(cachedGallery);
  if (fresh) return fresh;

  if (await isDbConnected()) {
    try {
      await ensureDbSeeded();
      const rawGallery = (await GalleryModel.find({})
        .sort({ uploadedAt: -1 })
        .lean()) as unknown as DBGalleryItem[];
      const mapped = rawGallery.map((g: DBGalleryItem) => ({
        id: g._id.toString(),
        imageUrl: g.imageUrl,
        sourceUrl: g.sourceUrl || "",
        category: g.category,
        title: g.title,
        uploadedAt: g.uploadedAt,
      }));
      cachedGallery = writeCache(mapped);
      return mapped;
    } catch (err) {
      console.error("Failed to fetch gallery from database, using static fallback:", err);
    }
  }
  return [...defaultGallery]
    .map((item, index) => ({
      id: `static-gallery-${index}`,
      ...item,
    }))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
}

export function getFacilities(): Facility[] {
  return defaultFacilities;
}

export async function createNotice(notice: Omit<Notice, "id" | "_id">): Promise<Notice> {
  cachedNotices = null;
  if (await isDbConnected()) {
    const doc = await NoticeModel.create(notice);
    return { id: doc._id.toString(), ...notice };
  }
  throw new Error("Database is not connected. Cannot save notice.");
}

export async function createGalleryItem(
  item: Omit<GalleryItem, "id" | "_id">,
): Promise<GalleryItem> {
  cachedGallery = null;
  if (await isDbConnected()) {
    const doc = await GalleryModel.create(item);
    return { id: doc._id.toString(), ...item };
  }
  throw new Error("Database is not connected. Cannot save gallery item.");
}

export async function createFacultyMember(
  member: Omit<Faculty, "id" | "_id">,
): Promise<Faculty> {
  cachedFaculty = null;
  if (await isDbConnected()) {
    const doc = await FacultyModel.create(member);
    return { id: doc._id.toString(), ...member };
  }
  throw new Error("Database is not connected. Cannot save faculty member.");
}

export async function saveContactInquiry(
  inquiry: Omit<ContactInquiry, "_id">,
): Promise<boolean> {
  if (await isDbConnected()) {
    try {
      await ContactModel.create(inquiry);
      return true;
    } catch (err) {
      console.error("Failed to save contact inquiry to DB:", err);
      return false;
    }
  }
  // Never silently claim success when the database is unavailable
  return false;
}

export async function updateNotice(
  id: string,
  notice: Omit<Notice, "id" | "_id">,
): Promise<Notice | null> {
  cachedNotices = null;
  if (await isDbConnected()) {
    try {
      const oldDoc = await NoticeModel.findById(id);
      if (oldDoc && oldDoc.attachmentUrl && oldDoc.attachmentUrl !== notice.attachmentUrl) {
        await deleteCloudinaryAsset(oldDoc.attachmentUrl);
      }
      const doc = await NoticeModel.findByIdAndUpdate(id, notice, { new: true });
      if (doc) {
        return {
          id: doc._id.toString(),
          title: doc.title,
          description: doc.description,
          date: doc.date,
          category: doc.category,
          isImportant: doc.isImportant,
          importanceColor: doc.importanceColor || "blue",
          attachmentUrl: doc.attachmentUrl || "",
        };
      }
      return null;
    } catch (err) {
      console.error("Failed to update notice in database:", err);
      return null;
    }
  }
  return null;
}

export async function updateFacultyMember(
  id: string,
  member: Omit<Faculty, "id" | "_id">,
): Promise<Faculty | null> {
  cachedFaculty = null;
  if (await isDbConnected()) {
    try {
      const oldDoc = await FacultyModel.findById(id);
      if (oldDoc && oldDoc.imageUrl && oldDoc.imageUrl !== member.imageUrl) {
        await deleteCloudinaryAsset(oldDoc.imageUrl);
      }
      const doc = await FacultyModel.findByIdAndUpdate(id, member, { new: true });
      if (doc) {
        return {
          id: doc._id.toString(),
          name: doc.name,
          subject: doc.subject,
          qualification: doc.qualification || "",
          experience: doc.experience || "",
          imageUrl: doc.imageUrl || "",
          order: doc.order || 99,
        };
      }
      return null;
    } catch (err) {
      console.error("Failed to update faculty member in database:", err);
      return null;
    }
  }
  return null;
}

export async function deleteNotice(id: string): Promise<boolean> {
  cachedNotices = null;
  if (await isDbConnected()) {
    try {
      const doc = await NoticeModel.findById(id);
      if (doc) {
        if (doc.attachmentUrl) {
          await deleteCloudinaryAsset(doc.attachmentUrl);
        }
        await NoticeModel.findByIdAndDelete(id);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete notice from database:", err);
      return false;
    }
  }
  return false;
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  cachedGallery = null;
  if (await isDbConnected()) {
    try {
      const doc = await GalleryModel.findById(id);
      if (doc) {
        if (doc.imageUrl) {
          await deleteCloudinaryAsset(doc.imageUrl);
        }
        await GalleryModel.findByIdAndDelete(id);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete gallery item from database:", err);
      return false;
    }
  }
  return false;
}

export async function deleteFacultyMember(id: string): Promise<boolean> {
  cachedFaculty = null;
  if (await isDbConnected()) {
    try {
      const doc = await FacultyModel.findById(id);
      if (doc) {
        if (doc.imageUrl) {
          await deleteCloudinaryAsset(doc.imageUrl);
        }
        await FacultyModel.findByIdAndDelete(id);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete faculty member from database:", err);
      return false;
    }
  }
  return false;
}
