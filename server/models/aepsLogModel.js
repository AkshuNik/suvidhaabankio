const db = require("../db");

const insertAepsLog = async (logData) => {
  const {
    txn_id,
    user_id,
    ref_no,
    transaction_type,
    request_log,
    response_log,
    ip_address,
    device_id,
    status,
  } = logData;

  await db.query(
    `INSERT INTO aeps_logs (
      txn_id, user_id, ref_no, transaction_type, request_log,
      response_log, ip_address, device_id, status, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, NOW())`,
    [
      txn_id,
      user_id,
      ref_no,
      transaction_type,
      JSON.stringify(request_log),
      JSON.stringify(response_log),
      ip_address,
      device_id,
      status,
    ]
  );
};

module.exports = { insertAepsLog };
