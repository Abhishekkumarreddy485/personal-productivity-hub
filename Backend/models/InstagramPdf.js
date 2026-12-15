
const mongoose = require('mongoose');

const instagramPdfSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    instagramUrls: {
      type: [String],
      required: true
    },

    pdfFilename: {
      type: String,
      default: null
    },

    pdfPath: {
      type: String,
      default: null
    },

    imageCount: {
      type: Number,
      default: 0
    },

    pageCount: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },

    errorMessage: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('InstagramPdf', instagramPdfSchema);
