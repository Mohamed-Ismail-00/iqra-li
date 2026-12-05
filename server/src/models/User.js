const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "email is not valid"],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "reviewer", "admin"], default: "user" },
    isActive: { type: Boolean, default: true },
    language: { type: String, enum: ["ar", "en"], default: "ar" },
    // Document types a reviewer can review; empty for other roles.
    specialties: [{ type: mongoose.Schema.Types.ObjectId, ref: "DocumentType" }],
    // Default retention for new documents.
    retentionDays: { type: Number, enum: [30, 90, 365], default: 90 },
  },
  { timestamps: true },
);

// Used before deleting, disabling or demoting an admin: the platform must keep one.
userSchema.statics.countActiveAdmins = function () {
  return this.countDocuments({ role: "admin", isActive: true });
};

// The hash never leaves the server; populated specialties go out as type keys.
userSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    ret.specialties = (ret.specialties || []).map((type) => (type && type.key) || type);
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
