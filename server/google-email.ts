import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

interface GoogleEmailOptions {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

interface PasswordResetEmailOptions {
  to: string;
  resetLink: string;
  userName?: string;
  language: 'en' | 'fr';
}

interface EmployeeInvitationEmailOptions {
  to: string;
  employeeName: string;
  businessName: string;
  invitedBy: string;
  position?: string;
  department?: string;
  language: 'en' | 'fr';
}

// Create transporter for Google Workspace
let transporter: Transporter | null = null;

function createTransporter(): Transporter {
  if (transporter) {
    return transporter;
  }

  console.log('🔧 Google Workspace Email Configuration Check:');
  console.log('  Gmail user exists:', !!process.env.GMAIL_USER);
  console.log('  Gmail user value:', process.env.GMAIL_USER);
  console.log('  Gmail password exists:', !!process.env.GMAIL_APP_PASSWORD);
  console.log('  Gmail password first 5 chars:', process.env.GMAIL_APP_PASSWORD?.substring(0, 5) + '...');

  transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER, // Your Google Workspace email
      pass: process.env.GMAIL_APP_PASSWORD // App password or OAuth token
    },
    // Optional: Add security options
    secure: true,
    port: 465
  });

  return transporter;
}

export async function sendEmail(options: GoogleEmailOptions): Promise<boolean> {
  console.log('📧 Google Workspace Email Configuration Check:');
  console.log('  Gmail user exists:', !!process.env.GMAIL_USER);
  console.log('  Gmail user value:', process.env.GMAIL_USER);
  console.log('  Gmail password exists:', !!process.env.GMAIL_APP_PASSWORD);
  console.log('  Recipient:', options.to);

  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.log('📧 Email would be sent to:', options.to);
    console.log('📧 Subject:', options.subject);
    console.log('📧 Content:', options.text || 'HTML email');
    console.log('⚠️ Google Workspace credentials not configured - email not sent');
    return false;
  }

  try {
    const emailTransporter = createTransporter();
    
    const mailOptions = {
      from: {
        name: 'AssemblrAI - Mitchell\'s Second Hand',
        address: process.env.GMAIL_USER
      },
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    console.log('📧 Attempting to send email via Google Workspace:');
    console.log('  To:', options.to);
    console.log('  From:', mailOptions.from.address);
    console.log('  Subject:', options.subject);

    const result = await emailTransporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully via Google Workspace to:', options.to);
    console.log('📧 Message ID:', result.messageId);
    console.log('📧 Response:', result.response);
    
    return true;
  } catch (error: any) {
    console.error('❌ Google Workspace email error:', error);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error code:', error.code);
    
    if (error.code === 'EAUTH') {
      console.error('❌ Authentication failed. Check your Gmail credentials and app password.');
    }
    
    return false;
  }
}

// Keep the same email template functions - they work perfectly with Google Workspace too!
export function generatePasswordResetEmail(options: PasswordResetEmailOptions): GoogleEmailOptions {
  const { language, resetLink, userName, to } = options;
  
  if (language === 'fr') {
    // French template for Quebec Bill 96 compliance
    return {
      to,
      subject: 'Réinitialisation de votre mot de passe - AssemblrAI',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Réinitialisation de mot de passe</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border: 1px solid #e1e5e9; border-top: none; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 14px; color: #6c757d; border-radius: 0 0 8px 8px; }
            .security-notice { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AssemblrAI</h1>
              <p style="margin: 0; opacity: 0.9;">Scanner. Magasiner. Construire.</p>
              <p style="margin: 5px 0 0 0; font-size: 14px;">Mitchell's Second Hand Store</p>
            </div>
            
            <div class="content">
              <h2>Réinitialisation de votre mot de passe</h2>
              
              ${userName ? `<p>Bonjour ${userName},</p>` : '<p>Bonjour,</p>'}
              
              <p>Vous avez demandé la réinitialisation de votre mot de passe pour votre compte AssemblrAI. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
              
              <div style="text-align: center;">
                <a href="${resetLink}" class="button">Réinitialiser mon mot de passe</a>
              </div>
              
              <div class="security-notice">
                <strong>Important :</strong>
                <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                  <li>Ce lien expirera dans 1 heure pour des raisons de sécurité</li>
                  <li>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email</li>
                  <li>Ne partagez jamais ce lien avec quelqu'un d'autre</li>
                </ul>
              </div>
              
              <p>Cordialement,<br>L'équipe AssemblrAI<br>Mitchell's Second Hand Store</p>
            </div>
            
            <div class="footer">
              <p>Cet email a été envoyé depuis AssemblrAI. Si vous avez des questions, contactez-nous.</p>
              <p style="margin: 5px 0 0 0; font-size: 12px;">268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        AssemblrAI - Réinitialisation de mot de passe
        Mitchell's Second Hand Store
        
        ${userName ? `Bonjour ${userName},` : 'Bonjour,'}
        
        Vous avez demandé la réinitialisation de votre mot de passe pour votre compte AssemblrAI.
        
        Cliquez sur ce lien pour créer un nouveau mot de passe :
        ${resetLink}
        
        IMPORTANT :
        - Ce lien expirera dans 1 heure pour des raisons de sécurité
        - Si vous n'avez pas demandé cette réinitialisation, ignorez cet email
        - Ne partagez jamais ce lien avec quelqu'un d'autre
        
        Cordialement,
        L'équipe AssemblrAI
        Mitchell's Second Hand Store
        268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada
      `
    };
  }

  // English template (default)
  return {
    to,
    subject: 'Reset Your Password - AssemblrAI',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border: 1px solid #e1e5e9; border-top: none; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 14px; color: #6c757d; border-radius: 0 0 8px 8px; }
          .security-notice { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AssemblrAI</h1>
            <p style="margin: 0; opacity: 0.9;">Scan. Shop. Build.</p>
            <p style="margin: 5px 0 0 0; font-size: 14px;">Mitchell's Second Hand Store</p>
          </div>
          
          <div class="content">
            <h2>Reset Your Password</h2>
            
            ${userName ? `<p>Hello ${userName},</p>` : '<p>Hello,</p>'}
            
            <p>You requested to reset your password for your AssemblrAI account. Click the button below to create a new password:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset My Password</a>
            </div>
            
            <div class="security-notice">
              <strong>Important:</strong>
              <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                <li>This link will expire in 1 hour for security reasons</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Never share this link with anyone else</li>
              </ul>
            </div>
            
            <p>Best regards,<br>The AssemblrAI Team<br>Mitchell's Second Hand Store</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from AssemblrAI. If you have questions, please contact us.</p>
            <p style="margin: 5px 0 0 0; font-size: 12px;">268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      AssemblrAI - Password Reset
      Mitchell's Second Hand Store
      
      ${userName ? `Hello ${userName},` : 'Hello,'}
      
      You requested to reset your password for your AssemblrAI account.
      
      Click this link to create a new password:
      ${resetLink}
      
      IMPORTANT:
      - This link will expire in 1 hour for security reasons
      - If you didn't request this reset, please ignore this email
      - Never share this link with anyone else
      
      Best regards,
      The AssemblrAI Team
      Mitchell's Second Hand Store
      268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada
    `
  };
}

export async function sendPasswordResetEmail(options: PasswordResetEmailOptions): Promise<boolean> {
  console.log('🚀 sendPasswordResetEmail called with Google Workspace:', {
    to: options.to,
    language: options.language,
    userName: options.userName
  });
  
  const emailContent = generatePasswordResetEmail(options);
  console.log('📧 Generated email content, calling Google Workspace sendEmail...');
  
  const result = await sendEmail(emailContent);
  console.log('📧 Google Workspace sendEmail returned:', result);
  
  return result;
}

export function generateEmployeeInvitationEmail(options: EmployeeInvitationEmailOptions): GoogleEmailOptions {
  const { language, employeeName, businessName, invitedBy, position, department, to } = options;
  
  if (language === 'fr') {
    // French template for Quebec Bill 96 compliance
    return {
      to,
      subject: `Invitation d'équipe - ${businessName} sur AssemblrAI`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Invitation d'équipe</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border: 1px solid #e1e5e9; border-top: none; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 14px; color: #6c757d; border-radius: 0 0 8px 8px; }
            .info-box { background: #e3f2fd; border: 1px solid #bbdefb; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AssemblrAI</h1>
              <p style="margin: 0; opacity: 0.9;">Scanner. Magasiner. Construire.</p>
              <p style="margin: 5px 0 0 0; font-size: 14px;">Mitchell's Second Hand Store</p>
            </div>
            
            <div class="content">
              <h2>🎉 Bienvenue dans l'équipe !</h2>
              
              <p>Bonjour ${employeeName},</p>
              
              <p><strong>${invitedBy}</strong> vous a invité à rejoindre l'équipe <strong>${businessName}</strong> sur AssemblrAI !</p>
              
              ${position || department ? `
              <div class="info-box">
                <h3 style="margin-top: 0;">Détails de votre poste :</h3>
                ${position ? `<p><strong>Poste :</strong> ${position}</p>` : ''}
                ${department ? `<p><strong>Département :</strong> ${department}</p>` : ''}
              </div>
              ` : ''}
              
              <p>AssemblrAI est la plateforme révolutionnaire qui utilise l'IA pour identifier les produits via la caméra de votre téléphone. Parfait pour la gestion d'inventaire, les ventes et les opérations commerciales.</p>
              
              <p>Cordialement,<br>L'équipe AssemblrAI<br>Mitchell's Second Hand Store</p>
            </div>
            
            <div class="footer">
              <p>Cet email a été envoyé depuis AssemblrAI.</p>
              <p style="margin: 5px 0 0 0; font-size: 12px;">268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        AssemblrAI - Invitation d'équipe
        Mitchell's Second Hand Store
        
        Bonjour ${employeeName},
        
        ${invitedBy} vous a invité à rejoindre l'équipe ${businessName} sur AssemblrAI !
        
        ${position || department ? `
        Détails de votre poste :
        ${position ? `Poste : ${position}` : ''}
        ${department ? `Département : ${department}` : ''}
        ` : ''}
        
        AssemblrAI est la plateforme révolutionnaire qui utilise l'IA pour identifier les produits via la caméra de votre téléphone.
        
        Cordialement,
        L'équipe AssemblrAI
        Mitchell's Second Hand Store
        268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada
      `
    };
  }

  // English template (default)
  return {
    to,
    subject: `Team Invitation - ${businessName} on AssemblrAI`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Team Invitation</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border: 1px solid #e1e5e9; border-top: none; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 14px; color: #6c757d; border-radius: 0 0 8px 8px; }
          .info-box { background: #e3f2fd; border: 1px solid #bbdefb; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AssemblrAI</h1>
            <p style="margin: 0; opacity: 0.9;">Scan. Shop. Build.</p>
            <p style="margin: 5px 0 0 0; font-size: 14px;">Mitchell's Second Hand Store</p>
          </div>
          
          <div class="content">
            <h2>🎉 Welcome to the team!</h2>
            
            <p>Hello ${employeeName},</p>
            
            <p><strong>${invitedBy}</strong> has invited you to join the <strong>${businessName}</strong> team on AssemblrAI!</p>
            
            ${position || department ? `
            <div class="info-box">
              <h3 style="margin-top: 0;">Your Role Details:</h3>
              ${position ? `<p><strong>Position:</strong> ${position}</p>` : ''}
              ${department ? `<p><strong>Department:</strong> ${department}</p>` : ''}
            </div>
            ` : ''}
            
            <p>AssemblrAI is the revolutionary platform that uses AI to identify products through your phone's camera. Perfect for inventory management, sales, and business operations.</p>
            
            <p>Best regards,<br>The AssemblrAI Team<br>Mitchell's Second Hand Store</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from AssemblrAI.</p>
            <p style="margin: 5px 0 0 0; font-size: 12px;">268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      AssemblrAI - Team Invitation
      Mitchell's Second Hand Store
      
      Hello ${employeeName},
      
      ${invitedBy} has invited you to join the ${businessName} team on AssemblrAI!
      
      ${position || department ? `
      Your Role Details:
      ${position ? `Position: ${position}` : ''}
      ${department ? `Department: ${department}` : ''}
      ` : ''}
      
      AssemblrAI is the revolutionary platform that uses AI to identify products through your phone's camera.
      
      Best regards,
      The AssemblrAI Team
      Mitchell's Second Hand Store
      268 kichi mikan, Maniwaki, Quebec J9e3b1, Canada
    `
  };
}

export async function sendEmployeeInvitationEmail(options: EmployeeInvitationEmailOptions): Promise<boolean> {
  console.log('🚀 sendEmployeeInvitationEmail called with Google Workspace:', {
    to: options.to,
    employeeName: options.employeeName,
    businessName: options.businessName,
    language: options.language
  });
  
  const emailContent = generateEmployeeInvitationEmail(options);
  console.log('📧 Generated invitation email content, calling Google Workspace sendEmail...');
  
  const result = await sendEmail(emailContent);
  console.log('📧 Google Workspace sendEmail returned:', result);
  
  return result;
}