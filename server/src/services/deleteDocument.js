// MongoDB has no foreign keys, so deleting a document deletes everything that points to it (P2-10).
// Used by DELETE /documents/:id, DELETE /auth/me and, later, the retention purge job.
const mongoose = require("mongoose");
const Clause = require("../models/Clause");
const Deadline = require("../models/Deadline");
const Share = require("../models/Share");
const ReviewRequest = require("../models/ReviewRequest");
const Message = require("../models/Message");
const Document = require("../models/Document");
const storage = require("./storage");

async function deleteDocument(document) {
  const reviewIds = await ReviewRequest.find({ document: document._id }).distinct("_id");

  await Message.deleteMany({ reviewRequest: mongoose.trusted({ $in: reviewIds }) });
  await ReviewRequest.deleteMany({ document: document._id });
  await Clause.deleteMany({ document: document._id });
  await Deadline.deleteMany({ document: document._id });
  await Share.deleteMany({ document: document._id });
  await Document.deleteOne({ _id: document._id });

  // Files last: if Cloudinary fails, the data is already gone and the files are only orphans.
  try {
    await storage.deleteFiles(document.files.map((file) => file.publicId));
  } catch (err) {
    console.error(`Cloudinary delete failed for document ${document._id}:`, err.message);
  }
}

module.exports = deleteDocument;
