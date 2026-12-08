const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const deadlineSchema = new mongoose.Schema(
  {
    document: { type: ObjectId, ref: "Document", required: true },
    user: { type: ObjectId, ref: "User", required: true },
    clause: { type: ObjectId, ref: "Clause", default: null },
    title: { type: String, required: [true, "title is required"], trim: true, minlength: 1, maxlength: 200 },
    // A relative deadline («خلال 15 يوم من الإعلان») has no date until the user confirms it.
    date: {
      type: Date,
      default: null,
      required: [
        function () {
          return !this.needsConfirmation;
        },
        "date is required unless the deadline needs confirmation",
      ],
    },
    relativeText: { type: String, maxlength: 300, default: null },
    needsConfirmation: { type: Boolean, default: false },
    source: { type: String, enum: ["ai", "user"], default: "user" },
    remind7Sent: { type: Boolean, default: false },
    remind1Sent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// A new date means new reminders.
deadlineSchema.pre("save", function () {
  if (!this.isNew && this.isModified("date")) {
    this.remind7Sent = false;
    this.remind1Sent = false;
  }
});

deadlineSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model("Deadline", deadlineSchema);
