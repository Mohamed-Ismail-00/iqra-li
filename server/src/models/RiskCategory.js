const mongoose = require("mongoose");

const riskCategorySchema = new mongoose.Schema(
  {
    // The 12 seeded keys are the labels the models were trained on (PLAN.en.md 5.6).
    key: {
      type: String,
      required: [true, "key is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z_]{2,30}$/, "key must be 2-30 lowercase letters or _"],
      immutable: true,
    },
    nameAr: { type: String, required: [true, "nameAr is required"], trim: true, minlength: 2, maxlength: 60 },
    nameEn: { type: String, required: [true, "nameEn is required"], trim: true, minlength: 2, maxlength: 60 },
    descriptionAr: { type: String, trim: true, maxlength: 500, default: "" },
    descriptionEn: { type: String, trim: true, maxlength: 500, default: "" },
    defaultSeverity: { type: String, enum: ["high", "medium", "info"], default: "medium" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

riskCategorySchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("RiskCategory", riskCategorySchema);
