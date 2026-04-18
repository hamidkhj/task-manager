const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOverdueEmail = async (toEmail, task) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Task Manager" <noreply@taskmanager.com>',
      to: toEmail,
      subject: `Overdue Task Alert: ${task.title}`,
      text: `Your task "${task.title}" was due on ${new Date(task.master_deadline).toLocaleString()} and is now overdue. Please log in to update its status.`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2 style="color: #EF4444;">Overdue Task Alert</h2>
          <p>Your task <strong>${task.title}</strong> is now overdue.</p>
          <p><strong>Deadline:</strong> ${new Date(task.master_deadline).toLocaleString()}</p>
          <p>Please log in to your Task Manager account to update its status.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${toEmail} for task ${task.id}: ${info.messageId}`);
  } catch (error) {
    console.error(`Error sending email to ${toEmail}:`, error);
  }
};

module.exports = { sendOverdueEmail };
