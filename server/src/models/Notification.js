const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // The client builds the text with t("notifications.<type>", params), in the reader's language.
    type: {
      type: String,
      required: true,
      enum: [
        "analysis_done",
        "analysis_failed",
        "deadline_reminder",
        "document_shared",
        "review_claimed",
        "review_message",
        "review_done",
      ],
    },
    params: { type: Object, default: {} },
    link: { type: String, default: "" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ user: 1, isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
