const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

// Many-to-many between User and Document: a read-only share.
const shareSchema = new mongoose.Schema(
  {
    document: { type: ObjectId, ref: "Document", required: true },
    owner: { type: ObjectId, ref: "User", required: true },
    viewer: {
      type: ObjectId,
      ref: "User",
      required: true,
      validate: {
        validator(viewer) {
          return !viewer.equals(this.owner);
        },
        message: "viewer must be another user",
      },
    },
  },
  { timestamps: true },
);

shareSchema.index({ document: 1, viewer: 1 }, { unique: true });
shareSchema.index({ viewer: 1 });

module.exports = mongoose.model("Share", shareSchema);
