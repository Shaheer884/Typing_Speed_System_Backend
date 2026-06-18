const express = require('express');
const router = express.Router();
const Result = require('../models/Result');
const { protect } = require('../middleware/authMiddleware');

// @desc    Save a new test result
// @route   POST /api/results
router.post('/', protect, async (req, res) => {
  const { wpm, accuracy, errors } = req.body;
  try {
    const result = await Result.create({
      user: req.user._id,
      wpm,
      accuracy,
      errors
    });
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: 'Error saving result' });
  }
});

// @desc    Get top 10 results for leaderboard
// @route   GET /api/results/leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const topScores = await Result.find()
      .populate('user', 'username') // Joins the User collection to get the name
      .sort({ wpm: -1, accuracy: -1 }) // Sort by WPM (highest first)
      .limit(10);
    res.json(topScores);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
});
// @desc    Get user's personal leaderboard
// @route   GET /api/results/my-scores
router.get('/my-scores', protect, async (req, res) => {
  try {
    const myScores = await Result.find({ user: req.user._id })
      .populate('user', 'username')
      .sort({ wpm: -1, accuracy: -1 })
      .limit(10);
    res.json(myScores);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching personal scores' });
  }
});

module.exports = router;