// const mongoose = require('mongoose');

// const quoteSchema = new mongoose.Schema({
//   owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
//   text: { type: String },
//   imageUrl: { type: String },
//   imageId: { type: String }, // ✅ for Cloudinary public_id (needed for delete/update)
//   favorite: { type: Boolean, default: false },
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model('Quote', quoteSchema);

// models/Quote.js
const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  text: { type: String },
  fileUrl: { type: String },
  fileId: { type: String },
  fileType: { 
    type: String, 
    enum: ['image', 'pdf', null],  // allow null
    default: null                  // no fileType for text-only
  },
  favorite: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

quoteSchema.index({ owner: 1, book: 1, createdAt: -1 });


module.exports = mongoose.model('Quote', quoteSchema);
