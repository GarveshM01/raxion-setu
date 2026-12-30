import "dotenv/config";
import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { Beneficiary, connectDatabase, Token } from "./models.js";

const app = express();
const port = Number(process.env.API_PORT || 8787);

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map((value) => value.trim()) : true }));
app.use(express.json({ limit: "32kb" }));

const idPattern = /^BEN-\d{3}$/;

function normalizeId(value) {
  return String(value || "").trim().toUpperCase();
}

function mapBeneficiary(beneficiary) {
  return {
    id: beneficiary.id,
    cardNo: beneficiary.cardNo,
    mobile: beneficiary.mobile,
    name: beneficiary.name,
    categoryKey: beneficiary.categoryKey,
    familyCount: beneficiary.familyCount,
    familyMembers: beneficiary.familyMembers,
    fps: beneficiary.fps,
    entitlement: beneficiary.entitlement,
    history: beneficiary.history,
    notifications: beneficiary.notifications,
  };
}

function mapToken(token) {
  return { id: token.tokenId, mode: token.mode, status: token.status, time: token.scheduledTime, ownerId: token.beneficiaryId };
}

app.get("/health", async (_req, res, next) => {
  try {
    await Beneficiary.findOne().select("_id").lean();
    res.json({ ok: true, database: "mongodb" });
  } catch (error) {
    next(error);
  }
});

app.get("/beneficiaries", async (_req, res, next) => {
  try { res.json((await Beneficiary.find().sort({ id: 1 }).lean()).map(mapBeneficiary)); } catch (error) { next(error); }
});

app.get("/beneficiaries/:id", async (req, res, next) => {
  const identifier = String(req.params.id || "").trim();
  const id = normalizeId(identifier);
  if (!idPattern.test(id) && !/^MP-\d{2}-\d{4}-\d{4}$/.test(id) && !/^\d{10}$/.test(id)) return res.status(400).json({ error: "लाभार्थी पहचान संख्या, राशन कार्ड संख्या या 10 अंकों का मोबाइल नंबर दर्ज करें।" });
  try {
    const beneficiary = await Beneficiary.findOne({ $or: [{ id }, { cardNo: id }, { mobile: id }] }).lean();
    if (!beneficiary) return res.status(404).json({ error: "लाभार्थी का विवरण उपलब्ध नहीं है।" });
    res.json(mapBeneficiary(beneficiary));
  } catch (error) { next(error); }
});

app.get("/beneficiaries/:id/tokens", async (req, res, next) => {
  const id = normalizeId(req.params.id);
  if (!idPattern.test(id)) return res.status(400).json({ error: "लाभार्थी पहचान संख्या मान्य नहीं है।" });
  try {
    const tokens = await Token.find({ beneficiaryId: id }).sort({ createdAt: -1 }).lean();
    res.json(tokens.map(mapToken));
  } catch (error) { next(error); }
});

app.post("/beneficiaries/:id/tokens", async (req, res, next) => {
  const id = normalizeId(req.params.id);
  const mode = String(req.body?.mode || "").trim().toLowerCase();
  if (!idPattern.test(id) || !["online", "qr"].includes(mode)) return res.status(400).json({ error: "मान्य लाभार्थी पहचान संख्या और वितरण माध्यम आवश्यक है।" });
  try {
    const beneficiary = await Beneficiary.exists({ id });
    if (!beneficiary) return res.status(404).json({ error: "लाभार्थी का विवरण उपलब्ध नहीं है।" });

    const tokenId = `API-${randomUUID().slice(0, 8).toUpperCase()}`;
    const scheduledTime = typeof req.body?.scheduledTime === "string" && req.body.scheduledTime.trim()
      ? req.body.scheduledTime.trim()
      : "10:30 पूर्वाह्न";
    if (scheduledTime.length > 32) return res.status(400).json({ error: "निर्धारित समय बहुत लंबा है।" });

    const token = await Token.create({ tokenId, beneficiaryId: id, mode, scheduledTime, active: true });
    res.status(201).json(mapToken(token));
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.beneficiaryId) {
      try {
        const activeToken = await Token.findOne({ beneficiaryId: id, active: true }).lean();
        return res.status(409).json({
          error: "एक सक्रिय टोकन पहले से मौजूद है। नया टोकन लेने से पहले इसे रद्द करें।",
          token: activeToken ? mapToken(activeToken) : null,
        });
      } catch (lookupError) {
        return next(lookupError);
      }
    }
    return next(error);
  }
});

app.delete("/tokens/:tokenId", async (req, res, next) => {
  const tokenId = String(req.params.tokenId || "").trim();
  if (!/^API-[A-Z0-9-]{8,}$/.test(tokenId)) return res.status(400).json({ error: "टोकन क्रमांक मान्य नहीं है।" });
  try {
    const token = await Token.findOneAndUpdate(
      { tokenId, status: "waiting", active: true },
      { $set: { status: "cancelled", active: false } },
      { new: true },
    );
    if (!token) return res.status(404).json({ error: "प्रतीक्षारत टोकन उपलब्ध नहीं है या उसका निपटारा हो चुका है।" });
    res.status(204).end();
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "सेवा में त्रुटि हुई। कृपया कुछ समय बाद पुनः प्रयास करें।" });
});

async function start() {
  await connectDatabase();
  app.listen(port, () => console.log(`Ration Setu API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error("API startup failed:", error);
  process.exitCode = 1;
});
