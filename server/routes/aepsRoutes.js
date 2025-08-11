const express = require("express");
const router = express.Router();
const {getBankListFromDB, syncBankListFromProvider, createBank, updateBank, deleteBank} = require("../controllers/AEPS/bankController");
const agentController = require("../controllers/AEPS/agentsController");
const authMiddleware = require("../middleware/authMiddleware");
// const { authMiddleware, roleCheck } = require("../middleware/authMiddleware");
const { aepsTransaction, getAepsTransactions, getAepsTransactionStatus } = require("../controllers/AEPS/aepsTransactionController");
// const { aepsCallback } = require("../controllers/AEPS/aepsCallbackController");
const { handleAepsCallback } = require("../controllers/AEPS/aepsCallbackController");

// Get all banks
router.get("/banks",  getBankListFromDB);
// Sync from AEPS Provider
router.get("/banks/sync",  syncBankListFromProvider);
// Manual CRUD
router.post("/banks",  createBank);
router.put("/banks/:id",  updateBank);
router.delete("/banks/:id",  deleteBank);


// router.post("/agent", authMiddleware, roleCheck(['superadmin']), agentController.createAgent);
router.post("/agent", authMiddleware, agentController.createAgent);
router.get("/agent", authMiddleware, agentController.getAgents);
router.put("/agent/:id", authMiddleware, agentController.updateAgent);
router.delete("/agent/:id", authMiddleware, agentController.deleteAgent);

router.post("/transaction", authMiddleware, aepsTransaction);
router.get("/aeps-history", authMiddleware, getAepsTransactions);
router.get("/transaction-status/:txn_id", authMiddleware, getAepsTransactionStatus);

router.post("/callback", handleAepsCallback);

module.exports = router;
