const insuranceService = require('../../services/insuranceService');

const purchaseInsurance = async (req, res) => {
  try {
    const payload = req.body;
    const transaction = await insuranceService.handleInsurancePurchase(payload);
    res.json({ success: true, message: 'Insurance transaction created', data: transaction });
  } catch (error) {
    console.error('Insurance Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

const getUserInsurance = async (req, res) => {
  try {
    const userId = req.params.userId;
    const transactions = await insuranceService.fetchUserTransactions(userId);
    res.json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
};

module.exports = {
  purchaseInsurance,
  getUserInsurance
};
