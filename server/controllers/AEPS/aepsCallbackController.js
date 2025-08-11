const crypto = require('crypto');
const { insertAepsLog } = require('./aepsTransactionService'); // structure ke hisab se

const AEPS_SECRET = process.env.AEPS_SECRET_KEY || "dummysecret";

const handleAepsCallback = async (req, res) => {
  try {
    const signature = req.headers['x-signature'];
    const payload = JSON.stringify(req.body);
    const callbackData = req.body;

    // Step 1: Verify Signature
    const expectedSignature = crypto
      .createHmac('sha256', AEPS_SECRET)
      .update(payload)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(401).json({ success: false, message: 'Invalid signature' });
    }

    // Step 2: Extract and Log Callback Data
    const {
      txn_id,
      ref_no,
      status,
      response,
      transaction_type,
      device_id,
      user_id
    } = callbackData;

    console.log("✅ Received AEPS Callback:", callbackData);

    await insertAepsLog({
      txn_id,
      ref_no,
      transaction_type: transaction_type || "callback",
      request_log: payload,
      response_log: JSON.stringify(response || {}),
      ip_address: req.ip,
      device_id: req.headers['device-id'] || device_id || null,
      status: status || "unknown",
      user_id: user_id || null
    });

    return res.status(200).json({ success: true, message: "Callback received and logged." });
  } catch (error) {
    console.error("❌ AEPS Callback Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = { handleAepsCallback };
