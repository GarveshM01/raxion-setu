import mongoose from "mongoose";

const { Schema } = mongoose;

const beneficiarySchema = new Schema({
  id: { type: String, required: true, unique: true, match: /^BEN-\d{3}$/ },
  cardNo: { type: String, required: true, unique: true },
  mobile: { type: String, required: true, unique: true },
  name: {
    en: { type: String, default: "" },
    hi: { type: String, required: true },
  },
  categoryKey: { type: String, required: true },
  familyCount: { type: Number, required: true },
  familyMembers: { type: [Schema.Types.Mixed], default: [] },
  fps: { type: Schema.Types.Mixed, required: true },
  entitlement: { type: Schema.Types.Mixed, default: {} },
  history: { type: [Schema.Types.Mixed], default: [] },
  notifications: { type: [Schema.Types.Mixed], default: [] },
}, { timestamps: true });

const tokenSchema = new Schema({
  tokenId: { type: String, required: true, unique: true },
  beneficiaryId: { type: String, required: true, match: /^BEN-\d{3}$/ },
  mode: { type: String, enum: ["online", "qr"], required: true },
  status: { type: String, enum: ["waiting", "serving", "completed", "cancelled", "noshow"], default: "waiting" },
  scheduledTime: { type: String, required: true, maxlength: 32 },
  active: { type: Boolean, default: true },
}, { timestamps: true });

tokenSchema.index(
  { beneficiaryId: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true },
    name: "one_active_token_per_beneficiary",
  },
);

export const Beneficiary = mongoose.models.Beneficiary
  || mongoose.model("Beneficiary", beneficiarySchema);
export const Token = mongoose.models.Token
  || mongoose.model("Token", tokenSchema);

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI must be configured before starting the API.");

  await mongoose.connect(uri);
  await Promise.all([Beneficiary.init(), Token.init()]);
}
