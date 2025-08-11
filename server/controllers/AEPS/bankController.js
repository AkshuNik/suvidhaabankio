// const fs = require("fs");
// const path = require("path");

// exports.getBankList = (req, res) => {
//   const filePath = path.join(__dirname, "../data/bankList.json");
//   fs.readFile(filePath, "utf8", (err, data) => {
//     if (err) return res.status(500).json({ error: "Unable to load bank list" });
//     const banks = JSON.parse(data);
//     res.json(banks);
//   });
// };

// const fs = require("fs");
// const path = require("path");

// const defaultBanks = [
//   { code: "SBIN", name: "State Bank of India" },
//   { code: "HDFC", name: "HDFC Bank" },
//   { code: "ICIC", name: "ICICI Bank" },
//   { code: "PNB", name: "Punjab National Bank" }
// ];

// exports.getBankList = (req, res) => {
//   const filePath = path.join(__dirname, "../data/bankList.json");

//   fs.readFile(filePath, "utf8", (err, data) => {
//     if (err) {
//       console.warn("Bank file not found, using default list.");
//       return res.json(defaultBanks);  // fallback list
//     }

//     try {
//       const banks = JSON.parse(data);
//       if (Array.isArray(banks) && banks.length > 0) {
//         res.json(banks);
//       } else {
//         res.json(defaultBanks);  // fallback if file is empty or invalid
//       }
//     } catch (parseErr) {
//       console.warn("Bank file parse error, using default list.");
//       res.json(defaultBanks);  // fallback if JSON is invalid
//     }
//   });
// };

const pool = require("../../db");
const axios = require("axios");

// Get all banks
exports.getBankListFromDB = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM banks ORDER BY bank_name ASC");
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Unable to fetch bank list" });
  }
};

// Sync from Provider API
exports.syncBankListFromProvider = async (req, res) => {
  try {
    const response = await axios.get("https://paysprint.in/api/v1/service/aeps/banklist", {
      headers: {
        Authorization: `Bearer ${process.env.AEPS_TOKEN}`,
        Salt: process.env.AEPS_SALT
      }
    });

    const bankList = response.data;

    const upsertQuery = `
      INSERT INTO banks (iin, bank_name, bank_code, enabled)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (iin) DO UPDATE
      SET bank_name = EXCLUDED.bank_name,
          bank_code = EXCLUDED.bank_code,
          enabled = EXCLUDED.enabled;
    `;

    for (const bank of bankList) {
      await pool.query(upsertQuery, [bank.iin, bank.bank_name, bank.bank_code, bank.enabled]);
    }

    res.json({ message: "Bank list synced successfully", count: bankList.length });
  } catch (err) {
    console.error("Sync error:", err.message);
    res.status(500).json({ error: "Failed to sync bank list" });
  }
};

// Manual add
exports.createBank = async (req, res) => {
  const { iin, bank_name, bank_code, enabled } = req.body;
  if (!iin || !bank_name || !bank_code) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const check = await pool.query("SELECT * FROM banks WHERE iin = $1 OR bank_code = $2", [iin, bank_code]);
    if (check.rows.length > 0) {
      return res.status(409).json({ error: "Bank with same IIN or Code exists" });
    }

    await pool.query(
      "INSERT INTO banks (iin, bank_name, bank_code, enabled) VALUES ($1, $2, $3, $4)",
      [iin, bank_name, bank_code, enabled ?? true]
    );

    res.json({ message: "Bank added successfully" });
  } catch (err) {
    console.error("Insert error:", err.message);
    res.status(500).json({ error: "Database error" });
  }
};

// Update
exports.updateBank = async (req, res) => {
  const { id } = req.params;
  const { iin, bank_name, bank_code, enabled } = req.body;

  try {
    await pool.query(
      "UPDATE banks SET iin=$1, bank_name=$2, bank_code=$3, enabled=$4 WHERE id=$5",
      [iin, bank_name, bank_code, enabled, id]
    );
    res.json({ message: "Bank updated successfully" });
  } catch (err) {
    console.error("Update error:", err.message);
    res.status(500).json({ error: "Database error" });
  }
};

// Delete
exports.deleteBank = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM banks WHERE id=$1", [id]);
    res.json({ message: "Bank deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err.message);
    res.status(500).json({ error: "Database error" });
  }
};

