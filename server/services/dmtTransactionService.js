// Core business logic// server/services/dmtTransactionService.js
const beneficiaryModel = require('../models/beneficiaryModel');
const dmtTransactionModel = require('../models/dmtTransactionModel');
const { generateRefId } = require('../utils/helper');


const createBeneficiary = async (data) => {
  return await beneficiaryModel.insertBeneficiary(data);
};

const getBeneficiariesByUser = async (user_id) => {
  return await beneficiaryModel.getBeneficiariesByUser(user_id);
};

const verifyBeneficiary = async (id) => {
  return await beneficiaryModel.markBeneficiaryVerified(id);
};


const handleDmtTransaction = async (data) => {
  const charge = 5;
  const gst = parseFloat((charge * 0.18).toFixed(2));
  const comm = 3;
  const tds = 0;

  const openingBalance = 1000;
  const closingBalance = openingBalance - data.amount - charge - gst;

  const refId = generateRefId();

  const transactionPayload = {
    user_id: data.user_id,
    user_type: data.user_type || 'agent',
    mobile: data.mobile,
    bene_id: data.bene_id,
    bank_name: data.bank_name,
    account: data.account,
    ifsc_code: data.ifsc_code,
    amount: data.amount,
    opening_balance: openingBalance,
    closing_balance: closingBalance,
    charge,
    gst,
    tds,
    comm,
    trans_type: data.trans_type || 'NEFT',
    status: 'PENDING',
    message: 'Transaction initiated',
    apiname: 'DMT_PROVIDER',
    reference_id: refId,
    ackno: '',
    request_log: JSON.stringify(data), // ✅ Valid JSON
    response_log: JSON.stringify({}),  // ✅ Fixed here
  };

  const inserted = await dmtTransactionModel.insertDmtTransaction(transactionPayload);
  return {
    success: true,
    message: 'Transaction inserted successfully',
    data: inserted,
  };
};



module.exports = {
  createBeneficiary,
  getBeneficiariesByUser,
  verifyBeneficiary,
  handleDmtTransaction,
};
