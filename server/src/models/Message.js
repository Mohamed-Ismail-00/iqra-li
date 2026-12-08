const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const messageSchema = new mongoose.Schema(
  {
    reviewRequest: { type: ObjectId, ref: "ReviewRequest", required: true },
    sender: { type: ObjectId, ref: "User", required: true },
    text: { type: String, required: [true, "text is required"], trim: true, minlength: 1, maxlength: 2000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

messageSchema.index({ reviewRequest: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
