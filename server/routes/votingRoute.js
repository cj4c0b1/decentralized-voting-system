const express = require('express');
const { addCandidate, getCandidates, castVote, getWinner } = require('../controllers/votingController');

const router = express.Router();

// POST /api/v1/candidates - Add a candidate (owner only)
router.route('/candidates').post(addCandidate);

// GET /api/v1/candidates - List all candidates and their vote counts
router.route('/candidates').get(getCandidates);

// POST /api/v1/vote - Cast a vote
router.route('/vote').post(castVote);

// GET /api/v1/winner - Get the winner
router.route('/winner').get(getWinner);

module.exports = router;
