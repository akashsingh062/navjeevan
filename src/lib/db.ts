import mongoose from "mongoose";
import dns from "dns";

if (process.env.NODE_ENV === "development") {
  try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  } catch (err) {
    console.warn("Could not set custom DNS servers for database connection:", err);
  }
}

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

interface DnsAnswer {
  data: string;
}

interface DnsJsonResponse {
  Status: number;
  Answer?: DnsAnswer[];
}

declare global {
  var mongoose: MongooseCache | undefined;
}

if (!global.mongoose) {
  global.mongoose = { conn: null, promise: null };
}
const cached: MongooseCache = global.mongoose;

async function resolveMongoSrv(srvUri: string): Promise<string> {
  const match = srvUri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/?#]+)([^?#]*)(.*)$/);
  if (!match) return srvUri;

  const username = match[1];
  const password = match[2];
  const srvHost = match[3];
  const dbPath = match[4];
  const optionsPart = match[5];
  const dbName = dbPath ? dbPath.replace(/^\//, "") : "";

  const dnsProviders = [
    `https://dns.google/resolve?name=_mongodb._tcp.${srvHost}&type=SRV`,
    `https://cloudflare-dns.com/dns-query?name=_mongodb._tcp.${srvHost}&type=SRV`,
  ];

  for (const url of dnsProviders) {
    try {
      const headers: Record<string, string> = {};
      if (url.includes("cloudflare")) {
        headers["accept"] = "application/dns-json";
      }

      const res = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;

      const data = (await res.json()) as DnsJsonResponse;
      if (data.Status !== 0 || !data.Answer || data.Answer.length === 0) continue;

      const hosts = data.Answer.map((ans: DnsAnswer) => {
        const parts = ans.data.split(/\s+/);
        const target = parts[3].replace(/\.$/, "");
        const port = parts[2];
        return `${target}:${port}`;
      }).join(",");

      let txtOptions = "";
      for (const txtUrl of [
        `https://dns.google/resolve?name=${srvHost}&type=TXT`,
        `https://cloudflare-dns.com/dns-query?name=${srvHost}&type=TXT`,
      ]) {
        try {
          const txtRes = await fetch(txtUrl, {
            headers: txtUrl.includes("cloudflare") ? { accept: "application/dns-json" } : {},
            signal: AbortSignal.timeout(8000),
          });
          if (txtRes.ok) {
            const txtData = (await txtRes.json()) as DnsJsonResponse;
            if (txtData.Status === 0 && txtData.Answer && txtData.Answer.length > 0) {
              const txtRaw = txtData.Answer[0].data;
              txtOptions = txtRaw.replace(/^"|"$/g, "");
              break;
            }
          }
        } catch {
          // ignore error and try next provider
        }
      }

      let finalQuery = "ssl=true";
      if (txtOptions) finalQuery += `&${txtOptions}`;
      if (optionsPart) {
        const cleanOpts = optionsPart.replace(/^\?/, "");
        if (cleanOpts) finalQuery += `&${cleanOpts}`;
      }

      return `mongodb://${username}:${password}@${hosts}/${dbName}?${finalQuery}`;
    } catch (err) {
      console.warn("[DNS Fix] Resolution provider failed:", url, err);
    }
  }

  return srvUri;
}

export async function connectToDatabase() {
  if (!MONGODB_URI) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = (async () => {
      let connectionString = MONGODB_URI;
      if (connectionString.startsWith("mongodb+srv://")) {
        try {
          connectionString = await resolveMongoSrv(connectionString);
        } catch (err) {
          console.warn("[DNS Fix] Fallback to original srv string:", err);
        }
      }
      return mongoose.connect(connectionString, opts);
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
