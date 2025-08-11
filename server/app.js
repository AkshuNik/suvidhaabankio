const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const adminauthRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const aepsRoutes = require('./routes/aepsRoutes');
const dmtRoutes = require('./routes/dmtRoutes');
const insuranceRoutes = require('./routes/insuranceRoutes');


const app = express();
// app.use(cors());
// app.use(express.json());

//  Middleware
app.use(cookieParser()); // parse cookies from request
app.use(express.json()); // parse JSON body

//  Enable CORS with credentials
app.use(cors({
  origin: 'http://localhost:3000', // ✅ Your React frontend URL
  credentials: true                // ✅ Allow cookies
}));

//  Health Check
app.get('/', (req, res) => {
  res.send('API is running...');
});

//  Routes
app.use('/api/adminauth', adminauthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/aeps', aepsRoutes);
app.use('/api/dmt', dmtRoutes);
app.use('/api/insurance', insuranceRoutes);

//  Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
