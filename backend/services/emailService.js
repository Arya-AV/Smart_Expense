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
  },
  debug: true,    // Enable debug logging
  logger: true    // Enable console logging
};

// ✅ FIXED: Create transporter (note: createTransport, not createTransporter)
const createTransporter = () => {
  try {
    return nodemailer.createTransport(emailConfig); // ✅ FIXED: createTransport
  } catch (error) {
    console.error('❌ Email transporter creation failed:', error.message);
    throw new Error('Email service initialization failed');
  }
};

// Test email connection
const testEmailConnection = async () => {
  try {
    console.log('🔍 Testing email connection...');
    console.log('🔍 Email user:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
    console.log('🔍 Email pass:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
    
    const transporter = createTransporter();
    const result = await transporter.verify();
    console.log('✅ Email connection test passed');
    return { success: true, verified: result };
  } catch (error) {
    console.error('❌ Email connection test failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Send basic email with proper async/await
const sendEmail = async (options) => {
  try {
    console.log('📧 === SENDING EMAIL ===');
    console.log('📧 To:', options.to);
    console.log('📧 Subject:', options.subject);

    // Test connection first
    const connectionTest = await testEmailConnection();
    if (!connectionTest.success) {
      throw new Error(`Email connection failed: ${connectionTest.error}`);
    }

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

    console.log('📧 Sending email with options:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject
    });

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };

  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    console.error('❌ Email error details:', {
      code: error.code,
      command: error.command,
      response: error.response
    });
    throw new Error('Email could not be sent: ' + error.message);
  }
};

// ✅ FIXED: Welcome email with connection testing
const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    console.log('📧 === SENDING WELCOME EMAIL ===');
    console.log('📧 To:', userEmail);
    console.log('📧 Name:', userName);

    const welcomeHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to SmartExpense! 🎉</h1>
        </div>
        <div style="padding: 40px 20px; background: #f8fafc;">
          <h2 style="color: #1f2937;">Hi ${userName}! 👋</h2>
          <p style="color: #4b5563;">Thank you for joining SmartExpense! You're ready to take control of your finances.</p>
          
          <div style="margin: 30px 0; padding: 20px; background: #e0f2fe; border-left: 4px solid #10B981; border-radius: 5px;">
            <h3 style="color: #059669; margin: 0 0 10px 0;">Get Started:</h3>
            <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
              <li>Add your first expense</li>
              <li>Set up your budget goals</li>
              <li>Create or join expense groups</li>
              <li>Track your spending patterns</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/login" 
               style="background: #10B981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Login to Your Account
            </a>
          </div>
        </div>
      </div>
    `;

    const result = await sendEmail({
      to: userEmail,
      subject: '🎉 Welcome to SmartExpense! Your Financial Journey Begins',
      html: welcomeHTML,
      text: `Welcome to SmartExpense, ${userName}! Thank you for joining us. Login at: ${process.env.FRONTEND_URL}/login`
    });

    console.log('✅ Welcome email sent successfully:', result.messageId);
    return result;

  } catch (error) {
    console.error('❌ Welcome email failed:', error.message);
    throw new Error(`Welcome email failed: ${error.message}`);
  }
};

// Password reset email
const sendPasswordResetEmail = async (userEmail, userName, resetToken) => {
  try {
    const resetURL = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const resetHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #dc2626; padding: 30px 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">🔐 Password Reset Request</h1>
        </div>
        <div style="padding: 30px 20px; background: #f8fafc;">
          <h2 style="color: #1f2937;">Hi ${userName}!</h2>
          <p style="color: #4b5563;">You requested a password reset. Click the link below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetURL}" style="background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset Password</a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This link expires in 10 minutes. If you didn't request this, please ignore this email.</p>
        </div>
      </div>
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

// Budget alert email
const sendBudgetAlertEmail = async (userEmail, userName, alertData) => {
  try {
    const alertHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f59e0b; padding: 30px 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">💰 Budget Alert</h1>
        </div>
        <div style="padding: 30px 20px; background: #f8fafc;">
          <h2 style="color: #1f2937;">Hi ${userName}!</h2>
          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0;">
            <p style="color: #92400e; margin: 0; font-weight: bold;">${alertData.message}</p>
          </div>
          <p style="color: #6b7280;">Keep track of your spending to stay within your budget goals!</p>
        </div>
      </div>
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

// Group invitation email
const sendGroupInvitationEmail = async (inviteeEmail, inviterName, groupName, inviteToken) => {
  try {
    const inviteURL = `${process.env.FRONTEND_URL}/join-group?token=${inviteToken}`;
    const inviteHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center; color: white;">
          <h1 style="margin: 0;">👥 You're Invited to Join a Group!</h1>
        </div>
        <div style="padding: 30px 20px; background: #f8fafc;">
          <h2 style="color: #1f2937;">Hi there! 👋</h2>
          <p style="color: #4b5563;"><strong>${inviterName}</strong> has invited you to join their expense group:</p>
          
          <div style="background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0;">
            <h3 style="margin: 0; color: #667eea;">📋 ${groupName}</h3>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${inviteURL}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">Join Group Now</a>
          </div>

          <p style="color: #6b7280; font-size: 14px;">If you don't want to join this group, simply ignore this email.</p>
        </div>
      </div>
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

// Expense notification email
const sendExpenseNotificationEmail = async (notificationData) => {
  try {
    console.log('📧 === SENDING EXPENSE NOTIFICATION ===');
    console.log('📧 Notification data:', JSON.stringify(notificationData, null, 2));

    const {
      recipientEmail,
      recipientName,
      expenseDescription,
      expenseAmount,
      yourShare,
      groupName,
      paidByName,
      paymentMethod,
      splitType,
      expenseDate
    } = notificationData;

    // Validate required fields
    if (!recipientEmail || !recipientName || !expenseDescription) {
      throw new Error('Missing required notification data');
    }

    const notificationHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 24px;">💰 New Expense Added!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Group: ${groupName}</p>
        </div>
        
        <div style="padding: 30px 20px; background: white;">
          <h2 style="color: #1f2937; margin-top: 0;">Hi ${recipientName}! 👋</h2>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <h3 style="color: #374151; margin: 0 0 15px 0;">📋 Expense Details</h3>
            <div style="color: #6b7280; line-height: 1.6;">
              <strong>Description:</strong> ${expenseDescription}<br/>
              <strong>Total Amount:</strong> ₹${Number(expenseAmount).toLocaleString('en-IN')}<br/>
              <strong>Your Share:</strong> <span style="color: #dc2626; font-weight: bold; font-size: 18px;">₹${Number(yourShare).toLocaleString('en-IN')}</span><br/>
              <strong>Paid By:</strong> ${paidByName}<br/>
              <strong>Payment Method:</strong> ${paymentMethod}<br/>
              <strong>Split Type:</strong> ${splitType}<br/>
              <strong>Date:</strong> ${expenseDate}
            </div>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/groups" 
               style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              View Group Details
            </a>
          </div>
        </div>
      </div>
    `;

    console.log('📧 Sending expense notification to:', recipientEmail);

    const result = await sendEmail({
      to: recipientEmail,
      subject: `💰 New expense in "${groupName}" - Your share: ₹${Number(yourShare).toLocaleString('en-IN')}`,
      html: notificationHTML,
      text: `New expense added to "${groupName}". Your share: ₹${Number(yourShare).toLocaleString('en-IN')}. Description: ${expenseDescription}. Paid by: ${paidByName}.`
    });

    console.log('✅ Expense notification sent successfully:', result.messageId);
    return result;
    
  } catch (error) {
    console.error('❌ Expense notification email failed:', error.message);
    throw new Error(`Failed to send expense notification: ${error.message}`);
  }
};

module.exports = {
  createTransporter,
  testEmailConnection,
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendBudgetAlertEmail,
  sendGroupInvitationEmail,
  sendExpenseNotificationEmail
};
