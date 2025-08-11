const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/Insurance/insuranceController');
const planController = require('../controllers/Insurance/planController');

// POST /api/insurance/purchase
router.post('/purchase', insuranceController.purchaseInsurance);

// GET /api/insurance/user/:userId
router.get('/user/:userId', insuranceController.getUserInsurance);


// POST /api/insurance/plan
router.post('/plan', planController.createPlan);
// GET /api/insurance/plan
router.get('/plan', planController.getPlans);

module.exports = router;
