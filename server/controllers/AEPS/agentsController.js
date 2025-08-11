const pool = require("../../db");
const bcrypt = require("bcrypt");

const createAgent = async (req, res) => {
  try {
    // 👇 Token se aaya hua user
    const user = req.user;

    // ✅ Role check
    // if (user.role !== 'superadmin') {
    //   return res.status(403).json({ error: "Only superadmin can create agents" });
    // }

    const {
      name, email, mobile, password, dob, gender,
      state, city, aadhaar_number, pan_number, shop_name,
      address, pincode, parent_id
    } = req.body;

    // 🔍 Check if email or mobile already exists
    const checkUser = await pool.query(
      "SELECT * FROM users WHERE email = $1 OR mobile = $2",
      [email, mobile]
    );
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ error: "Email or Mobile already exists" });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 📝 Insert agent
    const result = await pool.query(
      `INSERT INTO users (
        name, email, mobile, password, dob, gender, state, city,
        role, status, aadhaar_number, pan_number, shop_name, address, pincode, parent_id, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        'agent', 'active', $9, $10, $11, $12, $13, $14, NOW(), NOW()
      ) RETURNING *`,
      [
        name, email, mobile, hashedPassword, dob, gender, state, city,
        aadhaar_number, pan_number, shop_name, address, pincode, parent_id
      ]
    );

    res.status(201).json({ message: "Agent created successfully", agent: result.rows[0] });

  } catch (err) {
    console.error("Create Agent Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }

};

const getAgents = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, mobile, state, city, shop_name, status, created_at
       FROM users
       WHERE role = 'agent'
       ORDER BY created_at DESC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Get Agents Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


const updateAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    const {
      name, email, mobile, dob, gender, state, city,
      aadhaar_number, pan_number, shop_name, address, pincode, status
    } = req.body;

    const result = await pool.query(
      `UPDATE users SET
        name = $1, email = $2, mobile = $3, dob = $4, gender = $5,
        state = $6, city = $7, aadhaar_number = $8, pan_number = $9,
        shop_name = $10, address = $11, pincode = $12, status = $13, updated_at = NOW()
      WHERE id = $14 AND role = 'agent'
      RETURNING *`,
      [
        name, email, mobile, dob, gender,
        state, city, aadhaar_number, pan_number,
        shop_name, address, pincode, status, agentId
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Agent not found" });
    }

    res.status(200).json({ message: "Agent updated", agent: result.rows[0] });
  } catch (err) {
    console.error("Update Agent Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const deleteAgent = async (req, res) => {
  try {
    const agentId = req.params.id;

    const result = await pool.query(
      `DELETE FROM users WHERE id = $1 AND role = 'agent' RETURNING *`,
      [agentId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Agent not found" });
    }

    res.status(200).json({ message: "Agent deleted", agent: result.rows[0] });
  } catch (err) {
    console.error("Delete Agent Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = { createAgent, getAgents, updateAgent, deleteAgent };
