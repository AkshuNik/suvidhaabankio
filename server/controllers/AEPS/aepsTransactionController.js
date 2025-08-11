const { handleAepsTransaction, fetchAepsTransactions, getTransactionByTxnId } = require("./aepsTransactionService");

const aepsTransaction = async (req, res) => {
  try {
    const result = await handleAepsTransaction(req.body, req.user);
    res.status(200).json(result);
  } catch (error) {
    console.error("AEPS Transaction Error:", error);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getAepsTransactions = async (req, res) => {
  try {
    const transactions = await fetchAepsTransactions(req.user.id);
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    console.error("Fetch AEPS History Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch history" });
  }
};

const getAepsTransactionStatus = async (req, res) => {
  const { txn_id } = req.params;
  const user_id = req.user.id;

  try {
    const txn = await getTransactionByTxnId(txn_id, user_id);

    if (!txn) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction fetched successfully",
      data: txn,
    });
  } catch (error) {
    console.error("getAepsTransactionStatus error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { aepsTransaction, getAepsTransactions, getAepsTransactionStatus };
