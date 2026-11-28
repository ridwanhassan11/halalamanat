import fs from "fs";
import path from "path";
import { Biodata, InterestRequest, PaymentOrder, UserAccount } from "@/types/biodata";
import { SEED_BIODATAS } from "@/data/seedBiodatas";

// On Vercel serverless, process.cwd() is read-only; /tmp is writable per instance.
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "nikahpath-data")
  : path.join(process.cwd(), "data");
const BIODATAS_FILE = path.join(DATA_DIR, "biodatas.json");
const REQUESTS_FILE = path.join(DATA_DIR, "requests.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function sanitizeBiodataForPublic(
  b: Biodata,
  isAuthenticated: boolean
): Biodata {
  if (isAuthenticated) return b;
  return {
    ...b,
    guardianName: "",
    guardianPhone: "",
    guardianEmail: "",
  };
}

export function readBiodatasFromDisk(): Biodata[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(BIODATAS_FILE)) {
      fs.writeFileSync(
        BIODATAS_FILE,
        JSON.stringify(SEED_BIODATAS, null, 2),
        "utf-8"
      );
      return SEED_BIODATAS;
    }
    const raw = fs.readFileSync(BIODATAS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Biodata[];
    return Array.isArray(parsed) ? parsed : SEED_BIODATAS;
  } catch {
    return SEED_BIODATAS;
  }
}

export function writeBiodatasToDisk(biodatas: Biodata[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(BIODATAS_FILE, JSON.stringify(biodatas, null, 2), "utf-8");
  } catch {
    // Fallback gracefully on read-only environments
  }
}

export function readRequestsFromDisk(): InterestRequest[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(REQUESTS_FILE)) {
      fs.writeFileSync(REQUESTS_FILE, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(REQUESTS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as InterestRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeRequestsToDisk(requests: InterestRequest[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(REQUESTS_FILE, JSON.stringify(requests, null, 2), "utf-8");
  } catch {
    // Fallback gracefully on read-only environments
  }
}

export function readUsersFromDisk(): UserAccount[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(USERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as UserAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeUsersToDisk(users: UserAccount[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch {
    // Fallback gracefully
  }
}

export function readOrdersFromDisk(): PaymentOrder[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as PaymentOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOrdersToDisk(orders: PaymentOrder[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  } catch {
    // Fallback gracefully
  }
}
