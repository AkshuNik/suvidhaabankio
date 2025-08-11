// server/controllers/DMT/beneficiaryController.js
const {
  createBeneficiary,
  getBeneficiariesByUser,
  verifyBeneficiary,
} = require('../../services/dmtTransactionService');

exports.addBeneficiary = async (req, res) => {
  try {
    const { user_id, name, mobile, account_number, ifsc, bank_name } = req.body;
    if (!user_id || !name || !mobile || !account_number || !ifsc || !bank_name) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const newBeneficiary = await createBeneficiary({ user_id, name, mobile, account_number, ifsc, bank_name });
    res.status(201).json({ success: true, data: newBeneficiary });
  } catch (error) {
    console.error("Add Beneficiary Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.listBeneficiaries = async (req, res) => {
  try {
    const { user_id } = req.params;
    const beneficiaries = await getBeneficiariesByUser(user_id);
    res.status(200).json({ success: true, data: beneficiaries });
  } catch (error) {
    console.error("List Beneficiaries Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.verifyBeneficiary = async (req, res) => {
  try {
    const { id } = req.params;
    const verified = await verifyBeneficiary(id);
    res.status(200).json({ success: true, data: verified });
  } catch (error) {
    console.error("Verify Beneficiary Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
