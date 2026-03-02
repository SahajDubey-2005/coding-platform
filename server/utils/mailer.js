import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const PLATFORM_NAME = 'CP Platform';
const OTP_VALID_MINUTES = 10;

/**
 * Send OTP verification email
 * @param {string} email - Recipient email
 * @param {string} otp - 6-digit OTP
 * @returns {Promise<void>}
 */
export async function sendOtpEmail(email, otp) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Your ${PLATFORM_NAME} verification code`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1a1a1a;">${PLATFORM_NAME}</h2>
        <p>Your verification code is:</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
        <p style="color: #666;">This code expires in ${OTP_VALID_MINUTES} minutes. Do not share it with anyone.</p>
      </div>
    `,
    text: `${PLATFORM_NAME} - Your verification code is ${otp}. It expires in ${OTP_VALID_MINUTES} minutes. Do not share it.`,
  };

  await transporter.sendMail(mailOptions);
}

export default { sendOtpEmail };
