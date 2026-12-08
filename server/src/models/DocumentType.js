const mongoose = require("mongoose");

const documentTypeSchema = new mongoose.Schema(
  {
    // The key is used in code and filters, so it cannot change after creation.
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
    // Extra instructions added to the Gemini prompt for this type.
    promptHints: { type: String, trim: true, maxlength: 2000, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

documentTypeSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("DocumentType", documentTypeSchema);
