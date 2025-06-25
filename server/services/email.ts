import nodemailer from 'nodemailer';

// Create transporter - using SMTP configuration
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

export async function sendContactFormEmail(formData: {
  name: string;
  email: string;
  message: string;
}) {
  const mailOptions = {
    from: `"${formData.name}" <${formData.email}>`,
    to: 'sameer.s.chopra@gmail.com',
    subject: `New Contact Form Message from Portfolio Website - ${formData.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2C3E50; border-bottom: 2px solid #3498DB; padding-bottom: 10px;">
          New Message from Portfolio Website
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>From:</strong> ${formData.name}</p>
          <p><strong>Email:</strong> ${formData.email}</p>
          <p><strong>Source:</strong> Personal Portfolio Website (sameerchopra.com)</p>
        </div>
        
        <div style="margin: 20px 0;">
          <h3 style="color: #2C3E50;">Message:</h3>
          <div style="background-color: white; padding: 15px; border-left: 4px solid #3498DB; border-radius: 4px;">
            ${formData.message.replace(/\n/g, '<br>')}
          </div>
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
          <p>This message was sent from your portfolio website contact form.</p>
          <p>Please reply directly to ${formData.email} to respond to this inquiry.</p>
        </div>
      </div>
    `,
    text: `
New Contact Form Message from Portfolio Website

From: ${formData.name}
Email: ${formData.email}
Source: Personal Portfolio Website

Message:
${formData.message}

---
This message was sent from your portfolio website contact form.
Please reply directly to ${formData.email} to respond to this inquiry.
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}