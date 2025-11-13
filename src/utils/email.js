const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendWelcomeEmail = async (email, username) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to Blog Website',
      html: `
        <h2>Welcome ${username}!</h2>
        <p>Thank you for registering on our blog platform.</p>
        <p>We're excited to have you as part of our community!</p>
      `
    });
  } catch (error) {
    console.error('Email sending failed:', error);
  }
};

module.exports = { sendWelcomeEmail };