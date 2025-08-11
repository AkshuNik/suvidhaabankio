const db = require('../db');

const insertDmtTransaction = async (data) => {
  const query = `
    INSERT INTO dmt_transactions (
      user_id, user_type, mobile, bene_id, bank_name, account, ifsc_code,
      amount, opening_balance, closing_balance, charge, gst, tds, comm,
      trans_type, status, message, apiname, reference_id, ackno,
      request_log, response_log
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13, $14,
      $15, $16, $17, $18, $19, $20,
      $21, $22
    ) RETURNING *;
  `;
  
  const requestLog = JSON.stringify(data.request_log || {});
  const responseLog = JSON.stringify(data.response_log || {});
  
  const values = [
    data.user_id, data.user_type, data.mobile, data.bene_id, data.bank_name,
    data.account, data.ifsc_code, data.amount, data.opening_balance, data.closing_balance,
    data.charge, data.gst, data.tds, data.comm, data.trans_type,
    data.status, data.message, data.apiname, data.reference_id, data.ackno,
    data.request_log, data.response_log
  ];

  
  const result = await db.query(query, values);
  return result.rows[0];
};

const getTransactionByRefId = async (refId) => {
  const query = `SELECT * FROM dmt_transactions WHERE reference_id = $1 LIMIT 1`;
  const result = await db.query(query, [refId]);
  return result.rows[0];
};

const getUserDmtTransactions = async (userId) => {
  const query = `SELECT * FROM dmt_transactions WHERE user_id = $1 ORDER BY created_at DESC`;
  const result = await db.query(query, [userId]);
  return result.rows;
};

module.exports = {
  insertDmtTransaction,
  getTransactionByRefId,
  getUserDmtTransactions
};
