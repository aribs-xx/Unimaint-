const transporter = require('../config/nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER) {
    console.log('📧 Email skipped (no EMAIL_USER configured)');
    return;
  }
  try {
    await transporter.sendMail({
      from: `"UniMaint" <${process.env.EMAIL_USER}>`,
      to, subject, html,
    });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error('📧 Email failed:', err.message);
  }
};

const reportStatusEmail = (recipientName, reportTitle, newStatus, role) => {
  const statusMessages = {
    porter_approved:      { label: 'Porter Verified',        color: '#534AB7', message: 'Your report has been verified by the porter and forwarded to the Head Porter for review.' },
    head_porter_approved: { label: 'Forwarded to Admin',     color: '#534AB7', message: 'Your report has been reviewed by the Head Porter and forwarded to the Super Admin for final approval.' },
    hod_approved:         { label: 'HOD Endorsed',           color: '#534AB7', message: 'Your report has been endorsed by your HOD and forwarded to the Super Admin for final approval.' },
    final_approved:       { label: '✅ Fully Approved',      color: '#3B6D11', message: 'Your maintenance report has been given final approval and will be actioned promptly.' },
    declined:             { label: '❌ Declined',            color: '#EF4444', message: 'Your report has been declined. Please review the feedback and consider resubmitting with more detail.' },
  };

  const status = statusMessages[newStatus];
  if (!status) return null;

  return {
    subject: `UniMaint — Your report "${reportTitle}" has been updated`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
        <div style="background: #3B6D11; padding: 20px 24px; border-radius: 8px 8px 0 0;">
          <h2 style="color: #EAF3DE; margin: 0; font-size: 18px;">UniMaint</h2>
          <p style="color: #97C459; margin: 4px 0 0; font-size: 12px;">University Infrastructure Maintenance System</p>
        </div>
        <div style="border: 1px solid #e0e0da; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p style="color: #333; font-size: 14px;">Hi <strong>${recipientName}</strong>,</p>
          <p style="color: #555; font-size: 14px;">Your maintenance report has been updated:</p>
          <div style="background: #f9faf7; border-left: 4px solid ${status.color}; padding: 12px 16px; border-radius: 0 6px 6px 0; margin: 16px 0;">
            <p style="margin: 0 0 4px; font-size: 13px; font-weight: bold; color: #1a1a1a;">${reportTitle}</p>
            <p style="margin: 0; font-size: 12px; color: ${status.color}; font-weight: 600;">${status.label}</p>
          </div>
          <p style="color: #555; font-size: 13px;">${status.message}</p>
          <p style="color: #888; font-size: 12px; margin-top: 24px; border-top: 1px solid #f0f0ec; padding-top: 16px;">
            Log in to your UniMaint portal to view the full status of your report.
          </p>
        </div>
      </div>
    `,
  };
};

module.exports = { sendEmail, reportStatusEmail };