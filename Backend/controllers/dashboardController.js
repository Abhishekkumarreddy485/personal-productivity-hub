const Book = require('../models/Book');
const Quote = require('../models/Quote');
const InterviewQuestion = require('../models/InterviewQuestion');

exports.getSummary = async (req, res) => {
  try {
    const owner = req.user._id;
    const [books, quotes, interviewQuestions] = await Promise.all([
      Book.countDocuments({ owner }),
      Quote.countDocuments({ owner }),
      InterviewQuestion.countDocuments({ createdBy: owner }),
    ]);

    res.json({ books, quotes, interviewQuestions });
  } catch (err) {
    console.error('Dashboard summary error:', err);
    res.status(500).json({ message: 'Failed to fetch dashboard summary' });
  }
};
