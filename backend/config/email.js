const nodemailer = require('nodemailer');

// Email configuration
const emailConfig = {
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
};

// Create transporter
const createTransporter = () => {
  try {
    return nodemailer.createTransport(emailConfig);
  } catch (error) {
    console.error('❌ Email transporter creation failed:', error.message);
    throw new Error('Email service initialization failed');
  }
};

// Test email connection
const testEmailConnection = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email service is ready');
    return true;
  } catch (error) {
    console.error('❌ Email service connection failed:', error.message);
    return false;
  }
};

// Send basic email
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: {
        name: 'SmartExpense',
        address: process.env.EMAIL_USER
      },
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: options.attachments || []
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };

  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw new Error('Email could not be sent: ' + error.message);
  }
};

// ✅ FIXED: Better error handling for email templates
const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    const welcomeHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to SmartExpense! 🎉</h1>
        </div>
        <div style="padding: 40px 20px; background: #f8fafc;">
          <h2 style="color: #1f2937;">Hi ${userName}! 👋</h2>
          <p style="color: #4b5563;">Thank you for joining SmartExpense! You're ready to take control of your finances.</p>
        </div>
      </div>
    `;

    return await sendEmail({
      to: userEmail,
      subject: '🎉 Welcome to SmartExpense!',
      html: welcomeHTML,
      text: `Welcome to SmartExpense, ${userName}!`
    });
  } catch (error) {
    console.error('❌ Welcome email failed:', error.message);
    // ✅ Don't throw error, just log it
    return { success: false, error: error.message };
  }
};

const sendPasswordResetEmail = async (userEmail, userName, resetToken) => {
  try {
    const resetURL = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const resetHTML = `
      <h2>Password Reset Request</h2>
      <p>Hi ${userName},</p>
      <p>Click <a href="${resetURL}">here</a> to reset your password. This link expires in 10 minutes.</p>
    `;

    return await sendEmail({
      to: userEmail,
      subject: '🔐 Reset Your SmartExpense Password',
      html: resetHTML,
      text: `Hi ${userName}, reset your password at: ${resetURL}`
    });
  } catch (error) {
    console.error('❌ Password reset email failed:', error.message);
    return { success: false, error: error.message };
  }
};

const sendBudgetAlertEmail = async (userEmail, userName, alertData) => {
  try {
    const alertHTML = `
      <h2>💰 Budget Alert</h2>
      <p>Hi ${userName},</p>
      <p>${alertData.message}</p>
    `;

    return await sendEmail({
      to: userEmail,
      subject: `💰 Budget Alert: ${alertData.category}`,
      html: alertHTML,
      text: `Budget Alert: ${alertData.message}`
    });
  } catch (error) {
    console.error('❌ Budget alert email failed:', error.message);
    return { success: false, error: error.message };
  }
};

const sendGroupInvitationEmail = async (inviteeEmail, inviterName, groupName, inviteToken) => {
  try {
    const inviteURL = `${process.env.FRONTEND_URL}/join-group?token=${inviteToken}`;
    const inviteHTML = `
      <h2>👥 Group Invitation</h2>
      <p>${inviterName} invited you to join "${groupName}".</p>
      <a href="${inviteURL}">Join Group</a>
    `;

    return await sendEmail({
      to: inviteeEmail,
      subject: `👥 Join "${groupName}" on SmartExpense`,
      html: inviteHTML,
      text: `${inviterName} invited you to join "${groupName}". Join here: ${inviteURL}`
    });
  } catch (error) {
    console.error('❌ Group invitation email failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Email templates wrapper
const emailTemplates = {
  welcome: sendWelcomeEmail,
  passwordReset: sendPasswordResetEmail,
  budgetAlert: sendBudgetAlertEmail,
  groupInvitation: sendGroupInvitationEmail
};

module.exports = {
  sendEmail,
  testEmailConnection,
  emailTemplates,
  emailConfig,
  createTransporter
};
