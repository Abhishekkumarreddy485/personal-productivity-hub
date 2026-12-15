const Quote = require('../models/Quote');
const Book = require('../models/Book');
const { generateCSVBuffer, generatePDFBuffer } = require('../utils/exporters');
const cloudinary = require('../utils/cloudinary');
const { parsePagination } = require('../utils/pagination');

/**
 * Helper: upload image buffer to Cloudinary
 */
async function uploadToCloudinary(fileBuffer, resourceType = 'image') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'quotes', resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
}

/**
 * POST /books/:bookId/quotes
 */
// exports.createQuote = async (req, res) => {
//   try {
//     const owner = req.user._id;
//     const bookId = req.params.bookId;
//     const { text } = req.body;

//     if (!text && !req.file) {
//       return res.status(400).json({ message: 'Either text or image is required' });
//     }

//     const book = await Book.findById(bookId);
//     if (!book) return res.status(404).json({ message: 'Book not found' });

//     let imageUrl = null;
//     let imageId = null;

//     if (req.file) {
//       const result = await uploadToCloudinary(req.file.buffer);
//       imageUrl = result.secure_url;
//       imageId = result.public_id;
//     }

//     const quote = await Quote.create({
//       owner,
//       book: bookId,
//       text,
//       imageUrl,
//       imageId,
//     });

//     res.status(201).json(quote);
//   } catch (err) {
//     console.error('Error creating quote:', err);
//     res.status(500).json({ message: 'Server error creating quote' });
//   }
// };

// updated the code for pdfs

/**
 * POST /books/:bookId/quotes
 */
exports.createQuote = async (req, res) => {
  try {
    const owner = req.user._id;
    const bookId = req.params.bookId;
    const { text } = req.body;

    if (!text && !req.file) {
      return res.status(400).json({ message: 'Either text or file is required' });
    }

    const book = await Book.findOne({ _id: bookId, owner });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    let fileUrl = null;
    let fileId = null;
    let fileType = null;

    if (req.file) {
      // 👇 Detect file type based on MIME type
      const isImage = req.file.mimetype.startsWith("image/");
      const isPDF = req.file.mimetype === "application/pdf";

      if (!isImage && !isPDF) {
        return res.status(400).json({ message: "Only images or PDFs are allowed" });
      }

      // 👇 Upload with correct resource_type
      const result = await uploadToCloudinary(
        req.file.buffer,
        isPDF ? 'raw' : 'image'
      );

      fileUrl = result.secure_url;
      fileId = result.public_id;
      fileType = isPDF ? "pdf" : "image";
    }

    const quote = await Quote.create({
      owner,
      book: bookId,
      text,
      fileUrl,
      fileId,
      fileType,
    });

    res.status(201).json(quote);
  } catch (err) {
    console.error("Error creating quote:", err);
    res.status(500).json({ message: "Server error creating quote" });
  }
};


/**
 * GET /books/:bookId/quotes
 */
exports.getQuotesForBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    const owner = req.user._id;
    const { page, limit, skip } = parsePagination(req.query);
    const book = await Book.findOne({ _id: bookId, owner })
      .select('_id')
      .lean();

    if (!book) return res.status(404).json({ message: 'Book not found' });

    const filter = { book: bookId, owner };
    const [quotes, total] = await Promise.all([
      Quote.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Quote.countDocuments(filter),
    ]);

    res.json({ items: quotes, total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching quotes' });
  }
};

/** PUT /quotes/:id */

exports.updateQuote = async (req, res) => {
  try {
    let updateData = {};
    const owner = req.user._id;

    // Handle text or favorite if present (works for JSON or FormData text fields)
    if (req.body.text !== undefined) {
      updateData.text = req.body.text;
    }
    if (req.body.favorite !== undefined) {
      updateData.favorite = req.body.favorite;
    }

    // Handle image if provided
    if (req.file) {
      // Find existing quote to delete old image if present
      const quote = await Quote.findOne({ _id: req.params.id, owner });
      if (!quote) return res.status(404).json({ message: 'Quote not found' });

      const oldFileId = quote.fileId || quote.imageId;
      if (oldFileId) {
        await cloudinary.uploader.destroy(oldFileId, {
          resource_type: quote.fileType === 'pdf' ? 'raw' : 'image',
        });
      }

      const isPDF = req.file.mimetype === 'application/pdf';
      const result = await uploadToCloudinary(
        req.file.buffer,
        isPDF ? 'raw' : 'image'
      );

      updateData.fileUrl = result.secure_url;
      updateData.fileId = result.public_id;
      updateData.fileType = isPDF ? 'pdf' : 'image';
    }

    // If no data was provided, return error
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No update fields provided" });
    }

    const updatedQuote = await Quote.findOneAndUpdate(
      { _id: req.params.id, owner },
      updateData,
      { new: true }
    );

    if (!updatedQuote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    res.json(updatedQuote);
  } catch (error) {
    console.error("Error updating quote:", error);
    res.status(500).json({ message: "Server error updating quote" });
  }
};


/**
 * DELETE /quotes/:id
 */
exports.deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!quote) return res.status(404).json({ message: 'Quote not found' });

    const fileId = quote.fileId || quote.imageId;
    if (fileId) {
      await cloudinary.uploader.destroy(fileId, {
        resource_type: quote.fileType === 'pdf' ? 'raw' : 'image',
      });
    }

    await Quote.deleteOne({ _id: req.params.id, owner: req.user._id });
    res.json({ message: 'Quote deleted successfully' });
  } catch (err) {
    console.error('Error deleting quote:', err);
    res.status(500).json({ message: 'Server error deleting quote' });
  }
};

/**
 * GET /books/:bookId/export?format=csv|txt|pdf
 */
exports.exportQuotes = async (req, res) => {
  try {
    const { bookId } = req.params;
    const format = (req.query.format || 'txt').toLowerCase();

    const book = await Book.findOne({ _id: bookId, owner: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const quotes = await Quote.find({
      book: bookId,
      owner: req.user._id,
    }).sort({ createdAt: -1 }).lean();

    if (format === 'csv') {
      const buffer = await generateCSVBuffer(book, quotes);
      res.setHeader('Content-disposition', `attachment; filename="${book.title || 'book'}-quotes.csv"`);
      res.setHeader('Content-Type', 'text/csv');
      return res.send(buffer);
    } else if (format === 'pdf') {
      const buffer = await generatePDFBuffer(book, quotes);
      res.setHeader('Content-disposition', `attachment; filename="${book.title || 'book'}-quotes.pdf"`);
      res.setHeader('Content-Type', 'application/pdf');
      return res.send(buffer);
    } else {
      let out = `Quotes — ${book.title}\n\n`;
      quotes.forEach((q, idx) => {
        out += `${idx + 1}. ${q.text}\n\n`;
      });
      res.setHeader('Content-disposition', `attachment; filename="${book.title || 'book'}-quotes.txt"`);
      res.setHeader('Content-Type', 'text/plain');
      return res.send(out);
    }
  } catch (err) {
    console.error('Error exporting quotes:', err);
    res.status(500).json({ message: 'Server error exporting quotes' });
  }
};
