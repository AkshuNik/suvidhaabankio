const insuranceModel = require('../models/insuranceModel');

const handleInsurancePurchase = async (payload) => {
  // You can include validation or third-party API hit here
  const responseLog = {}; // dummy or actual response from insurance API

  const data = {
    ...payload,
    message: 'Insurance purchase initiated',
    response_log: responseLog
  };

  const savedTxn = await insuranceModel.insertInsuranceTransaction(data);
  return savedTxn;
};

const fetchUserTransactions = async (userId) => {
  return await insuranceModel.getUserInsuranceTransactions(userId);
};

module.exports = {
  handleInsurancePurchase,
  fetchUserTransactions
};
