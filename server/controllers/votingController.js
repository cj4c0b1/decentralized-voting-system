const { Web3 } = require('web3');
const fs = require('fs');
const path = require('path');
const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');
const ErrorHandler = require('../utils/errorHandler');

// Load deployment info
const deploymentPath = path.join(__dirname, '../../blockchain/deployment.json');
const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));

// Initialize Web3
const web3 = new Web3('http://127.0.0.1:8545');

// Initialize contract
const votingContract = new web3.eth.Contract(deployment.abi, deployment.address);

// Get owner account (first Hardhat account)
const OWNER_ADDRESS = deployment.deployer;

// Add Candidate (Owner Only)
exports.addCandidate = asyncErrorHandler(async (req, res, next) => {
    const { name } = req.body;

    if (!name) {
        return next(new ErrorHandler('Candidate name is required', 400));
    }

    try {
        // Send transaction from owner account
        const receipt = await votingContract.methods.addCandidate(name).send({
            from: OWNER_ADDRESS,
            gas: 500000
        });

        res.status(201).json({
            success: true,
            message: 'Candidate added successfully',
            transactionHash: receipt.transactionHash
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});

// Get All Candidates
exports.getCandidates = asyncErrorHandler(async (req, res, next) => {
    try {
        const candidates = await votingContract.methods.getCandidates().call();

        // Format the response
        const formattedCandidates = candidates.map((candidate, index) => ({
            index,
            name: candidate.name,
            voteCount: candidate.voteCount.toString()
        }));

        res.status(200).json({
            success: true,
            candidates: formattedCandidates
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});

// Cast Vote
exports.castVote = asyncErrorHandler(async (req, res, next) => {
    const { candidateIndex, voterAddress } = req.body;

    if (candidateIndex === undefined || !voterAddress) {
        return next(new ErrorHandler('Candidate index and voter address are required', 400));
    }

    try {
        // Check if voter has already voted
        const hasVoted = await votingContract.methods.hasVoted(voterAddress).call();
        
        if (hasVoted) {
            return next(new ErrorHandler('This address has already voted', 400));
        }

        // Send vote transaction
        const receipt = await votingContract.methods.vote(candidateIndex).send({
            from: voterAddress,
            gas: 500000
        });

        res.status(200).json({
            success: true,
            message: 'Vote casted successfully',
            transactionHash: receipt.transactionHash
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});

// Get Winner
exports.getWinner = asyncErrorHandler(async (req, res, next) => {
    try {
        const winnerName = await votingContract.methods.getWinner().call();

        if (!winnerName) {
            return next(new ErrorHandler('No votes have been cast yet', 404));
        }

        res.status(200).json({
            success: true,
            winner: winnerName
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});
