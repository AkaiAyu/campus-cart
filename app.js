import "dotenv/config";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { MongoClient } from "mongodb";
import sharp from "sharp";
import {
  randomUUID as id,
  randomBytes,
  scrypt,
  createHash,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { check, clean, listing, samples } from "./shared.js";
const derive = promisify(scrypt),
  digest = (s) => createHash("sha256").update(s).digest("hex");
const env = process.env;
const prod = env.NODE_ENV === "production" || env.VERCEL === "1";
const evaluation = env.EVALUATION_MODE === "true";
const restricted = prod && !evaluation;
const campus = env.CAMPUS_NAME?.trim() || "Greenfield College";
const domain = evaluation ? "" : env.EMAIL_DOMAIN?.trim().toLowerCase() || "";
const code = evaluation ? "" : env.CAMPUS_CODE;
if (prod && !env.MONGODB_URI) throw Error("Missing MONGODB_URI");
if (restricted && (!domain || !code || code.trim().length < 12)) {
  throw Error(
    "Set EMAIL_DOMAIN and CAMPUS_CODE (12+ characters) for campus access.",
  );
}

// One bounded pool and one initialization promise per warm function instance.
const client = new MongoClient(
  env.MONGODB_URI || "mongodb://127.0.0.1:27017/campuscart",
  {
    maxPoolSize: 5,
    maxIdleTimeMS: 60000,
    serverSelectionTimeoutMS: 10000,
  },
);
const db = client.db();
const collection = (name) =>
  db.collection((evaluation ? "evaluation_" : "") + name);
const users = collection("users"),
  sessions = collection("sessions"),
  items = collection("items"),
  messages = collection("messages");
async function initialize() {
  await client.connect();
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    messages.createIndex({ members: 1, created: -1 }),
    items.createIndex({ created: -1 }),
  ]);
  if (
    !restricted &&
    env.SEED !== "false" &&
    !(await items.findOne({}, { projection: { _id: 1 } }))
  ) {
    await items.bulkWrite(
      samples().map((sample) => ({
        updateOne: {
          filter: { _id: sample._id },
          update: { $setOnInsert: sample },
          upsert: true,
        },
      })),
    );
  }
}
let connection;
export function ready() {
  return (connection ??= initialize().catch((error) => {
    connection = undefined;
    throw error;
  }));
}
export const app = express();
if (env.VERCEL === "1" || env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(
  helmet({
    strictTransportSecurity: prod ? undefined : false,
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": prod ? [] : null,
        "img-src": ["'self'", "data:", "blob:"],
      },
    },
  }),
);
if (env.VERCEL !== "1") app.use(express.static("dist"));
app.use(async (req, res, next) => {
  await ready();
  next();
});
app.get(["/health", "/api/health"], async (req, res) => {
  await db.command({ ping: 1 });
  res.send("OK");
});
app.use(
  "/api",
  rateLimit({ windowMs: 60000, limit: 150 }),
  async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const token = req.headers.cookie?.match(
      /(?:^|; *)cc=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    if (token) {
      req.key = digest(token);
      const session = await sessions.findOne({
        _id: req.key,
        expires: { $gt: new Date() },
      });
      if (session)
        req.user = await users.findOne(
          { _id: session.uid },
          { projection: { password: 0, salt: 0 } },
        );
    }
    next();
  },
);
app.get("/api/photo/:item/:photo", async (req, res) => {
  check(req.user, "Sign in to view photos.", 401);
  const item = await items.findOne(
    { _id: req.params.item },
    { projection: { photos: { $elemMatch: { key: req.params.photo } } } },
  );
  const photo = item?.photos?.[0];
  check(photo, "Photo unavailable", 404);
  res.type("webp").send(Buffer.from(photo.data.buffer));
});
app.get("/api/state", async (req, res) => {
  const me = req.user;
  const results = await items
    .find(
      me
        ? restricted
          ? { _id: { $not: /^sample/ } }
          : {}
        : restricted
          ? { _id: null }
          : { _id: /^sample/ },
      {
        projection: { "photos.data": 0 },
      },
    )
    .sort({ created: -1 })
    .toArray();
  for (const i of results)
    i.photos = i.photos.map((p) =>
      typeof p === "string" ? p : "/api/photo/" + i._id + "/" + p.key,
    );
  res.json({
    campus,
    domain,
    invite: !!code,
    locked: restricted && !me,
    evaluation,
    me: me || null,
    items: results,
    messages: me
      ? await messages.find({ members: me._id }).sort({ created: 1 }).toArray()
      : [],
  });
});
app.use(
  ["/api/login", "/api/register"],
  rateLimit({
    windowMs: 600000,
    limit: 25,
    message: { error: "Too many attempts. Try again in 10 minutes." },
  }),
);
app.post(
  "/api/:action",
  (req, res, next) => {
    check(
      req.is("application/json") && req.get("X-Campus") === "1",
      "Invalid request",
      403,
    );
    next();
  },
  express.json({ limit: 4100000 }),
  async (req, res) => {
    const { action } = req.params,
      b = req.body,
      me = req.user,
      now = Date.now();
    check(b && typeof b === "object");
    if (["register", "login"].includes(action)) {
      const email = clean(b.email, 5, 180, "Email").toLowerCase();
      check(
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
          (!domain || email.endsWith("@" + domain)),
        "Enter your college email" +
          (domain ? " ending in @" + domain : "") +
          ".",
      );
      check(
        typeof b.password === "string" &&
          b.password.length >= 8 &&
          b.password.length <= 128,
        "Use 8–128 characters for your password.",
      );
      let user;
      if (action === "register") {
        check(!code || b.code === code, "Incorrect campus invite code.", 403);
        const salt = randomBytes(16).toString("hex");
        user = {
          _id: id(),
          email,
          name: clean(b.name, 2, 48, "Name"),
          saved: [],
          salt,
          password: (await derive(b.password, salt, 64)).toString("hex"),
        };
        await users.insertOne(user);
      } else {
        user = await users.findOne({ email });
        const key = await derive(b.password, user?.salt || "missing", 64);
        check(
          user && timingSafeEqual(key, Buffer.from(user.password, "hex")),
          "Incorrect email or password.",
          401,
        );
      }
      const token = randomBytes(32).toString("hex"),
        maxAge = 7 * 86400000;
      if (req.key) await sessions.deleteOne({ _id: req.key });
      await sessions.insertOne({
        _id: digest(token),
        uid: user._id,
        expires: new Date(now + maxAge),
      });
      res.cookie("cc", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: prod,
        maxAge,
      });
    } else if (action === "logout") {
      if (req.key) await sessions.deleteOne({ _id: req.key });
      res.clearCookie("cc");
    } else {
      check(me, "Please sign in again.", 401);
      const uid = me._id;
      check(b.id === undefined || typeof b.id === "string");
      const item =
        b.id && action !== "create"
          ? await items.findOne(
              { _id: b.id },
              action === "edit" ? {} : { projection: { photos: 0 } },
            )
          : null;
      if (action !== "create")
        check(item, "This listing is no longer available.", 404);
      if (action === "save") {
        check(item.owner !== uid, "This is your listing.");
        await users.updateOne(
          { _id: uid },
          b.value ? { $addToSet: { saved: b.id } } : { $pull: { saved: b.id } },
        );
      } else if (action === "message") {
        check(
          !item._id.startsWith("sample"),
          "Sample listings have no active seller.",
        );
        const buyer = item.owner === uid ? b.buyer : uid;
        check(typeof buyer === "string" && buyer !== item.owner);
        if (item.owner === uid)
          check(
            await messages.findOne({ item: b.id, from: buyer }),
            "Conversation unavailable.",
            403,
          );
        else
          check(
            !item.sold || (await messages.findOne({ item: b.id, from: buyer })),
            "Already sold.",
          );
        await messages.insertOne({
          _id: id(),
          item: b.id,
          members: [buyer, item.owner],
          from: uid,
          name: me.name,
          text: clean(b.text, 1, 1000, "Message"),
          created: now,
        });
      } else {
        check(
          action === "create" || item.owner === uid,
          "Only the seller can do that.",
          403,
        );
        if (action === "delete") {
          await items.deleteOne({ _id: b.id });
          await users.updateMany({ saved: b.id }, { $pull: { saved: b.id } });
          await messages.deleteMany({ item: b.id });
        } else if (action === "sold") {
          await items.updateOne({ _id: b.id }, { $set: { sold: !!b.value } });
        } else {
          check(["create", "edit"].includes(action));
          const fields = listing(b),
            photos = [];
          for (const url of fields.photos) {
            check(typeof url === "string");
            const old = item?.photos.find(
              (p) =>
                typeof p !== "string" &&
                url === "/api/photo/" + item._id + "/" + p.key,
            );
            if (old) {
              photos.push(old);
              continue;
            }
            check(
              /^data:image\/(jpeg|png|webp);base64,/.test(url) &&
                url.length <= 1000000,
              "Choose a smaller JPEG, PNG or WebP photo.",
            );
            try {
              const input = sharp(Buffer.from(url.split(",")[1], "base64"), {
                limitInputPixels: 20000000,
              });
              const meta = await input.metadata();
              check(["jpeg", "png", "webp"].includes(meta.format));
              const data = await input
                .rotate()
                .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
                .webp({ quality: 84 })
                .toBuffer();
              photos.push({ key: id(), data });
            } catch {
              check(false, "Could not read that photo.");
            }
          }
          fields.photos = photos;
          if (action === "edit")
            await items.updateOne({ _id: b.id }, { $set: fields });
          else
            await items.insertOne({
              ...fields,
              _id: id(),
              owner: uid,
              seller: me.name,
              created: now,
              sold: false,
            });
        }
      }
    }
    res.json({ ok: true });
  },
);
app.use((err, req, res, next) => {
  const status = err.code === 11000 ? 409 : err.status || 500;
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Invalid JSON request." });
  if (status >= 500) console.error(err.name, err.code);
  res.status(status).json({
    error:
      status === 409
        ? "Email already registered. Try signing in."
        : status === 413
          ? "Photos are too large."
          : status >= 500
            ? "Server error. Please retry."
            : err.message,
  });
});
