import { model, models, Schema, type InferSchemaType } from "mongoose";

const securityRuleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    expression: { type: String, required: true, trim: true },
    action: {
      type: String,
      enum: ["Block", "Managed Challenge", "JS Challenge", "Skip"],
      default: "Block",
    },
    enabled: { type: Boolean, default: true },
    domainId: { type: Schema.Types.ObjectId, ref: "Domain", index: true },
    matches: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type SecurityRuleDocument = InferSchemaType<typeof securityRuleSchema>;
export default models.SecurityRule ?? model("SecurityRule", securityRuleSchema);
