import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getDbPool } from './db';
import type { Enquiry, EnquiryStatus } from '@/types/project';

interface EnquiryRow extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
  project_name: string | null;
  status: EnquiryStatus;
  created_at: Date | string;
}

const ENQUIRY_WINDOW_MS = 10 * 60 * 1000;
const MAX_ENQUIRIES_PER_WINDOW = 5;
const MAX_GLOBAL_ENQUIRIES_PER_WINDOW = 30;
const MAX_ENQUIRY_TRACKED_IPS = 1000;

interface EnquiryRateLimitRecord {
  count: number;
  resetAt: number;
}

declare global {
  var __leelaEnquiryLimiter: Map<string, EnquiryRateLimitRecord> | undefined;
  var __leelaGlobalEnquiryLimiter: EnquiryRateLimitRecord | undefined;
}

function getEnquiryLimiter(): Map<string, EnquiryRateLimitRecord> {
  if (!globalThis.__leelaEnquiryLimiter) {
    globalThis.__leelaEnquiryLimiter = new Map();
  }
  return globalThis.__leelaEnquiryLimiter;
}

function pruneExpiredEnquiryLimits(map: Map<string, EnquiryRateLimitRecord>, now: number): void {
  for (const [key, entry] of map) {
    if (now >= entry.resetAt) {
      map.delete(key);
    }
  }
  if (globalThis.__leelaGlobalEnquiryLimiter && now >= globalThis.__leelaGlobalEnquiryLimiter.resetAt) {
    globalThis.__leelaGlobalEnquiryLimiter = undefined;
  }
}

export function checkEnquiryRateLimit(ip: string): boolean {
  const map = getEnquiryLimiter();
  const now = Date.now();
  pruneExpiredEnquiryLimits(map, now);

  const globalEntry = globalThis.__leelaGlobalEnquiryLimiter;
  if (globalEntry && globalEntry.count >= MAX_GLOBAL_ENQUIRIES_PER_WINDOW) {
    return false;
  }

  const entry = map.get(ip);
  if (!entry) {
    if (map.size >= MAX_ENQUIRY_TRACKED_IPS) {
      return false;
    }
  } else if (entry.count >= MAX_ENQUIRIES_PER_WINDOW) {
    return false;
  }

  if (!entry) {
    map.set(ip, { count: 1, resetAt: now + ENQUIRY_WINDOW_MS });
  } else {
    entry.count += 1;
    map.set(ip, entry);
  }

  if (!globalEntry) {
    globalThis.__leelaGlobalEnquiryLimiter = { count: 1, resetAt: now + ENQUIRY_WINDOW_MS };
  } else {
    globalThis.__leelaGlobalEnquiryLimiter = {
      count: globalEntry.count + 1,
      resetAt: globalEntry.resetAt,
    };
  }

  return true;
}

function rowToEnquiry(row: EnquiryRow): Enquiry {
  const createdIso =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : new Date(row.created_at).toISOString();

  return {
    id: Number(row.id),
    name: row.name,
    phone: row.phone,
    projectName: row.project_name || null,
    status: row.status === 'Contacted' ? 'Contacted' : 'New',
    createdAt: createdIso,
  };
}

export async function getAllEnquiries(): Promise<Enquiry[]> {
  const pool = getDbPool();
  const [rows] = await pool.query<EnquiryRow[]>(
    'SELECT * FROM enquiries ORDER BY created_at DESC, id DESC'
  );
  return rows.map(rowToEnquiry);
}

export async function createEnquiry(input: {
  name: string;
  phone: string;
  projectName: string | null;
}): Promise<Enquiry> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO enquiries (name, phone, project_name, status) VALUES (?, ?, ?, ?)',
    [input.name, input.phone, input.projectName, 'New']
  );

  const [rows] = await pool.execute<EnquiryRow[]>(
    'SELECT * FROM enquiries WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  if (!rows[0]) {
    throw new Error('Failed to load created enquiry.');
  }
  return rowToEnquiry(rows[0]);
}

export async function updateEnquiryStatus(
  id: number,
  status: EnquiryStatus
): Promise<Enquiry | null> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE enquiries SET status = ? WHERE id = ?',
    [status, id]
  );
  if (result.affectedRows === 0) {
    return null;
  }

  const [rows] = await pool.execute<EnquiryRow[]>(
    'SELECT * FROM enquiries WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ? rowToEnquiry(rows[0]) : null;
}

export async function deleteEnquiry(id: number): Promise<boolean> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'DELETE FROM enquiries WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}
