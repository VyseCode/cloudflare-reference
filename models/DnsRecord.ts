import { model, models, Schema, type InferSchemaType } from "mongoose";

const dnsRecordSchema = new Schema(
  {
    domainId: { type: Schema.Types.ObjectId, ref: "Domain", required: true, index: true },
    name: { type: String, required: true, trim: true, lowercase: true },
    type: {
      type: String,
      enum: ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV"],
      required: true,
    },
    content: { type: String, required: true, trim: true },
    ttl: { type: Number, enum: [60, 300, 1800, 3600, 7200], default: 300 },
    proxied: { type: Boolean, default: false },
    priority: { type: Number, min: 0 },
  },
  { timestamps: true },
);

dnsRecordSchema.index({ domainId: 1, name: 1, type: 1 }, { unique: true });

export type DnsRecordDocument = InferSchemaType<typeof dnsRecordSchema>;
export default models.DnsRecord ?? model("DnsRecord", dnsRecordSchema);
