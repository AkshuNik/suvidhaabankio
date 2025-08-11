const db = require("../../db");
 

const handleAepsTransaction = async (data, user) => {
  const {
    aadhaar_number,
    bank_iin,
    transaction_type,
    amount = 0,
    latitude,
    longitude,
    device_info
  } = data;

  if (!aadhaar_number || !transaction_type) {
    throw new Error("Missing required fields");
  }

  const agent = await db.query("SELECT aeps_bal FROM users WHERE id = $1", [user.id]);
  if (!agent.rows.length) throw new Error("Agent not found");

  let opening_balance = parseFloat(agent.rows[0].aeps_bal);
  let closing_balance = opening_balance;

  // Dummy withdraw: deduct balance if needed
  if (transaction_type === "CASH_WITHDRAWAL") {
    if (opening_balance < amount) {
      return { success: false, message: "Insufficient AEPS wallet balance" };
    }

    closing_balance = opening_balance - amount;

    await db.query(
      "UPDATE users SET aeps_bal = aeps_bal - $1 WHERE id = $2",
      [amount, user.id]
    );
  }

  const txn_id = "TXN" + Date.now();
  const ref_no = "REF" + Math.floor(100000 + Math.random() * 900000);
  const remark = transaction_type === "CASH_WITHDRAWAL" ? "Withdraw successful" : "Balance fetched";
  const status = "success";
  const message = "Transaction completed successfully";

  const mockResponse = {
    status,
    txn_id,
    ref_no,
    balance: "₹" + closing_balance.toFixed(2),
    message
  };

  const insertQuery = `
    INSERT INTO aeps_transactions
      (user_id, aadhaar_num, bank_iin, transaction_type, amount, status, message, 
      request_log, response_log, ref_no, txn_id, remark, opening_balance, closing_balance, updated_at)
    VALUES 
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW())
  `;

  await db.query(insertQuery, [
    user.id,
    aadhaar_number,
    bank_iin,
    transaction_type,
    amount,
    status,
    message,
    JSON.stringify(data),
    JSON.stringify(mockResponse),
    ref_no,
    txn_id,
    remark,
    opening_balance,
    closing_balance
  ]);

  await db.query(
  `INSERT INTO aeps_logs 
    (user_id, txn_id, ref_no, transaction_type, request_log, response_log, ip_address, device_id, status)
   VALUES 
    ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
  [
    user.id,
    txn_id,
    ref_no,
    transaction_type,
    JSON.stringify(data),           // original request
    JSON.stringify(mockResponse),   // dummy response
    data.ip_address || null,        // optional
    data.device_info?.device_id || null,
    status
  ]
);

  return {
    success: true,
    message,
    data: {
      txn_id,
      ref_no,
      status,
      remark,
      balance: mockResponse.balance,
      opening_balance,
      closing_balance
    }
  };

  

};

const fetchAepsTransactions = async (userId) => {
  const result = await db.query(
    "SELECT txn_id, ref_no, transaction_type, amount, status, remark, opening_balance, closing_balance, created_at FROM aeps_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20",
    [userId]
  );

  return result.rows;
};

const getTransactionByTxnId = async (txn_id, user_id) => {
  try {
    const query = `SELECT * FROM aeps_transactions WHERE txn_id = $1 AND user_id = $2`;
    const { rows } = await db.query(query, [txn_id, user_id]);

    if (rows.length === 0) {
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error("Error in getTransactionByTxnId:", error);
    throw error;
  }
};

const insertAepsLog = async ({
  user_id,
  txn_id,
  ref_no,
  transaction_type,
  request_log,
  response_log,
  ip_address,
  device_id,
  status
}) => {
  const query = `
    INSERT INTO aeps_logs (
      user_id, txn_id, ref_no, transaction_type,
      request_log, response_log, ip_address,
      device_id, status, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, NOW())
  `;
  const values = [
    user_id, txn_id, ref_no, transaction_type,
    request_log, response_log, ip_address,
    device_id, status
  ];
  await db.query(query, values);
};

module.exports = { handleAepsTransaction, fetchAepsTransactions, getTransactionByTxnId, insertAepsLog };
