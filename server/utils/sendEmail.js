const nodemailer = require('nodemailer');
require('dotenv').config();

const sendEmail = async (to, subject, html) => {
  // const transporter = nodemailer.createTransport({
  //   service: 'gmail',
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_PASS
  //   }
  // });

  // await transporter.sendMail({
  //   from: process.env.EMAIL_USER,
  //   to,
  //   subject,
  //   html
  // });

  console.log('\n📨 Fake Email Sent:');
  console.log('----------------------------');
  console.log('To: ', to);
  console.log('Subject: ', subject);
  console.log('Message:\n', html);
  console.log('----------------------------\n');

};

module.exports = sendEmail;