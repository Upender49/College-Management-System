const sgMail = require('@sendgrid/mail');
require('dotenv').config();
const EMAIL_KEY = process.env.EMAIL_KEY;
sgMail.setApiKey(EMAIL_KEY);

exports.studentOpt = async (user) => {
  console.log('welcome to Email services');
  const otp = Math.floor(Math.random() * 1000000 + 1)
  const html = `
  Dear <h3>${user.first_name} ${user.last_name}</h3>
  Welcome To <b>CampusIQ</b> College Management System (CMS),

  Your Login Verication Code <h1>${otp}<h1>
  `;
  const text = `Dear ${user.name}
  Welcome To CampusIQ College Management System (CMS),

  Your Login Verication Code ${otp}`;
  const message = {
    to: 'viswavardhanchary@gmail.com',
    from: 'viswamakeme@gmail.com',
    subject: 'OTP Verification to CampusIQ',
    text,
    html
  }
  try {
    const result = await sgMail.send(message);
    console.log(result);
    return otp;
  }catch(e) {
    console.log(e);
    return 0;
  }
}