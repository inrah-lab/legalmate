const mongoose = require("mongoose");

const chunkSchema = new mongoose.Schema(
  {
    docId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    vector: {
      type: [Number],
      required: true,
    },
    index: {
      type: Number,
      // position in the original document (optional but useful)
    },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Chunk", chunkSchema);
