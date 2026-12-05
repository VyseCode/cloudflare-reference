import { model, models, Schema, type InferSchemaType } from "mongoose";

const domainSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, lowercase: true },
    status: { type: String, enum: ["active", "pending"], default: "active" },
    plan: { type: String, enum: ["Free", "Pro", "Business"], default: "Free" },
    requestsToday: { type: Number, default: 0 },
    threatsBlocked: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type DomainDocument = InferSchemaType<typeof domainSchema>;
export default models.Domain ?? model("Domain", domainSchema);
