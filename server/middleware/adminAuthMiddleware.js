// const jwt = require('jsonwebtoken');
// require('dotenv').config();

// const adminAuthMiddleware = (req, res, next) => {
//   // const adminauthHeader = req.headers.authorization;
//   const adminauthHeader = req.cookies?.admin_token; // <-- get token from cookie

//   if (!adminauthHeader || !adminauthHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ message: 'Authorization token missing' });
//   }

//   const token = adminauthHeader.split(' ')[1];
//   try {
//     const admindecoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.admin = admindecoded;
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Invalid token' });
//   }
// };


// module.exports = adminAuthMiddleware;


const jwt = require('jsonwebtoken');
require('dotenv').config();

const adminAuthMiddleware = (req, res, next) => {
  const token = req.cookies?.admin_token; // Directly get token

  if (!token) {
    return res.status(401).json({ message: 'Authorization token missing from cookie' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = adminAuthMiddleware;
