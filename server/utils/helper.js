// utils/helper.js

const generateRefId = () => {
  const now = new Date();
  const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  return `SUVI${yyyymmdd}${random}`; // Example: SUVI202507190001
};

module.exports = {
  generateRefId,
};
