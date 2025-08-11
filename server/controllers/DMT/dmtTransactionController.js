// DMT API logic

const {
  insertDmtTransaction,
  getUserDmtTransactions,
  getTransactionByRefId,
} = require('../../models/dmtTransactionModel');
const { handleDmtTransaction } = require('../../services/dmtTransactionService');

const createDmtTransaction = async (req, res) => {
  try {
    const transactionData = req.body;
    const response = await handleDmtTransaction(transactionData);
    res.status(200).json(response);
  } catch (error) {
    console.error('DMT Transaction Error:', error);
    res.status(500).json({ success: false, message: 'Transaction failed', error: error.message });
  }
};

const getUserTransactions = async (req, res) => {
  try {
    const userId = req.params.userId;
    const transactions = await getUserDmtTransactions(userId);
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
};

const getTransactionByReference = async (req, res) => {
  try {
    const refId = req.params.refId;
    const transaction = await getTransactionByRefId(refId);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching transaction' });
  }
};

module.exports = {
  createDmtTransaction,
  getUserTransactions,
  getTransactionByReference,
};
