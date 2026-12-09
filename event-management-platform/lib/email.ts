import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendConfirmationEmail(
  to: string,
  eventName: string,
  registrationId: string,
  eventDetails: any
) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: `Registration Confirmed - ${eventName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { background: #f9fafb; padding: 30px; }
          .ticket-id { background: white; padding: 15px; border: 2px dashed #4F46E5; margin: 20px 0; text-align: center; font-size: 24px; font-weight: bold; }
          .details { background: white; padding: 20px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Registration Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Thank you for registering!</h2>
            <p>Your registration for <strong>${eventName}</strong> has been confirmed.</p>
            
            <div class="ticket-id">
              <div style="font-size: 14px; color: #666;">Registration ID</div>
              ${registrationId}
            </div>
            
            <div class="details">
              <h3>Event Details:</h3>
              <p><strong>Event:</strong> ${eventName}</p>
              <p><strong>Date:</strong> ${new Date(eventDetails.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> ${eventDetails.startTime} - ${eventDetails.endTime}</p>
              <p><strong>Venue:</strong> ${eventDetails.venue}</p>
              <p><strong>Type:</strong> ${eventDetails.eventType === 'online' ? 'Online Event' : 'Offline Event'}</p>
            </div>
            
            <p>Please save this email and bring your Registration ID to the event.</p>
            
            <p>If you have any questions, please contact the organizer at ${eventDetails.organizerEmail}</p>
          </div>
          <div class="footer">
            <p>This is an automated email. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}
