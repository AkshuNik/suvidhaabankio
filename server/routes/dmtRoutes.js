// server/routes/dmtRoutes.js
const express = require('express');
const router = express.Router();
const beneficiaryController = require('../controllers/DMT/beneficiaryController');
const {
  createDmtTransaction,
  getUserTransactions,
  getTransactionByReference,
} = require('../controllers/DMT/dmtTransactionController');


// Add beneficiary
router.post('/beneficiary', beneficiaryController.addBeneficiary);

// List beneficiaries by user_id
router.get('/beneficiary/:user_id', beneficiaryController.listBeneficiaries);

// Verify beneficiary (dummy)
router.put('/beneficiary/verify/:id', beneficiaryController.verifyBeneficiary);

// POST /api/dmt/transaction
router.post('/transaction', createDmtTransaction);

// GET /api/dmt/user/:userId
router.get('/user/:userId', getUserTransactions);

// GET /api/dmt/transaction/:refId
router.get('/transaction/:refId', getTransactionByReference);

module.exports = router;
