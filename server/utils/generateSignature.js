const crypto = require("crypto");

// Same payload jaisa callback me aayega
const payload = JSON.stringify({
  txn_id: "TXN001",
  ref_no: "REF123",
  status: "SUCCESS",
  response: { message: "Success" }
});

// Same secret as in .env file
const secret = "dummysecret"; // ← this should match AEPS_SECRET_KEY in .env

const signature = crypto
  .createHmac("sha256", secret)
  .update(payload)
  .digest("hex");

console.log("Generated Signature:", signature);
