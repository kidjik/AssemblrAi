import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  console.warn('⚠️ SENDGRID_API_KEY not found. Email functionality will be disabled.');
}

const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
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

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  console.log('🔧 SendGrid Configuration Check:');
  console.log('  API Key exists:', !!process.env.SENDGRID_API_KEY);
  console.log('  API Key first 10 chars:', process.env.SENDGRID_API_KEY?.substring(0, 10));
  console.log('  From email exists:', !!process.env.SENDGRID_FROM_EMAIL);
  console.log('  From email value:', process.env.SENDGRID_FROM_EMAIL);
  console.log('  Recipient:', options.to);

  if (!process.env.SENDGRID_API_KEY) {
    console.log('📧 Email would be sent to:', options.to);
    console.log('📧 Subject:', options.subject);
    console.log('📧 Content:', options.text || 'HTML email');
    return false;
  }

  try {
    // Use a verified sender email - this needs to be verified in SendGrid
    const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'mchabot02@gmail.com';
    
    const msg = {
      to: options.to,
      from: {
        email: fromEmail,
        name: 'AssemblrAI'
      },
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    console.log('📧 Attempting to send email:');
    console.log('  To:', options.to);
    console.log('  From:', msg.from.email);
    console.log('  Subject:', options.subject);
    console.log('  API Key prefix:', process.env.SENDGRID_API_KEY?.substring(0, 10) + '...');

    const response = await mailService.send(msg);
    console.log('✅ Email sent successfully to:', options.to);
    console.log('📧 SendGrid Response Status:', response[0].statusCode);
    console.log('📧 SendGrid Response Headers:', response[0].headers);
    return true;
  } catch (error: any) {
    console.error('❌ SendGrid email error:', error);
    console.error('❌ Error message:', error.message);
    if (error.response) {
      console.error('❌ Response status:', error.response.status);
      console.error('❌ Response headers:', error.response.headers);
      if (error.response.body) {
        console.error('❌ SendGrid error details:', JSON.stringify(error.response.body, null, 2));
      }
    }
    return false;
  }
}

export function generatePasswordResetEmail(options: PasswordResetEmailOptions): EmailOptions {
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
                  <li>Ce lien expire dans 1 heure pour votre sécurité</li>
                  <li>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email</li>
                  <li>Ne partagez jamais ce lien avec personne</li>
                </ul>
              </div>
              
              <p>Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :</p>
              <p style="word-break: break-all; color: #667eea; font-family: monospace; font-size: 14px;">${resetLink}</p>
              
              <p>Si vous avez des questions, contactez notre équipe d'assistance.</p>
              
              <p>Cordialement,<br>L'équipe AssemblrAI</p>
            </div>
            
            <div class="footer">
              <p>AssemblrAI - Scanner. Magasiner. Construire.</p>
              <p style="margin: 5px 0 0 0;">Cet email a été envoyé à ${to}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
AssemblrAI - Réinitialisation de mot de passe

${userName ? `Bonjour ${userName},` : 'Bonjour,'}

Vous avez demandé la réinitialisation de votre mot de passe pour votre compte AssemblrAI.

Cliquez sur ce lien pour réinitialiser votre mot de passe :
${resetLink}

IMPORTANT :
- Ce lien expire dans 1 heure
- Si vous n'avez pas demandé cette réinitialisation, ignorez cet email
- Ne partagez jamais ce lien

Cordialement,
L'équipe AssemblrAI
      `
    };
  } else {
    // English template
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
            </div>
            
            <div class="content">
              <h2>Reset Your Password</h2>
              
              ${userName ? `<p>Hello ${userName},</p>` : '<p>Hello,</p>'}
              
              <p>You recently requested to reset your password for your AssemblrAI account. Click the button below to create a new password:</p>
              
              <div style="text-align: center;">
                <a href="${resetLink}" class="button">Reset My Password</a>
              </div>
              
              <div class="security-notice">
                <strong>Important:</strong>
                <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                  <li>This link expires in 1 hour for your security</li>
                  <li>If you didn't request this reset, please ignore this email</li>
                  <li>Never share this link with anyone</li>
                </ul>
              </div>
              
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #667eea; font-family: monospace; font-size: 14px;">${resetLink}</p>
              
              <p>If you have any questions, please contact our support team.</p>
              
              <p>Best regards,<br>The AssemblrAI Team</p>
            </div>
            
            <div class="footer">
              <p>AssemblrAI - Scan. Shop. Build.</p>
              <p style="margin: 5px 0 0 0;">This email was sent to ${to}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
AssemblrAI - Password Reset

${userName ? `Hello ${userName},` : 'Hello,'}

You recently requested to reset your password for your AssemblrAI account.

Click this link to reset your password:
${resetLink}

IMPORTANT:
- This link expires in 1 hour
- If you didn't request this reset, ignore this email
- Never share this link with anyone

Best regards,
The AssemblrAI Team
      `
    };
  }
}

export async function sendPasswordResetEmail(options: PasswordResetEmailOptions): Promise<boolean> {
  console.log('🚀 sendPasswordResetEmail called with:', {
    to: options.to,
    language: options.language,
    userName: options.userName
  });
  
  const emailContent = generatePasswordResetEmail(options);
  console.log('📧 Generated email content, calling sendEmail...');
  
  const result = await sendEmail(emailContent);
  console.log('📧 sendEmail returned:', result);
  
  return result;
}

export function generateEmployeeInvitationEmail(options: EmployeeInvitationEmailOptions): EmailOptions {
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
            .highlight { background: #f8f9fa; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AssemblrAI</h1>
              <p style="margin: 0; opacity: 0.9;">Scanner. Magasiner. Construire.</p>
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
              
              <div class="highlight">
                <h3 style="margin-top: 0;">Qu'est-ce qu'AssemblrAI ?</h3>
                <p>AssemblrAI est une plateforme innovante qui utilise l'IA pour identifier les produits ménagers, fournir des liens d'achat et générer des instructions d'assemblage étape par étape. Votre équipe utilisera notre système VILS pour gérer l'inventaire et coordonner la logistique.</p>
              </div>
              
              <h3>Prochaines étapes :</h3>
              <ol>
                <li>Contactez ${invitedBy} pour recevoir vos informations de connexion</li>
                <li>Téléchargez l'application AssemblrAI sur votre appareil</li>
                <li>Consultez votre tableau de bord d'équipe et les systèmes d'IA assignés</li>
                <li>Commencez à collaborer avec votre équipe !</li>
              </ol>
              
              <p>Si vous avez des questions, n'hésitez pas à contacter ${invitedBy} ou notre équipe d'assistance.</p>
              
              <p>Nous sommes ravis de vous accueillir dans la famille AssemblrAI !</p>
              
              <p>Cordialement,<br>L'équipe AssemblrAI</p>
            </div>
            
            <div class="footer">
              <p>AssemblrAI - Scanner. Magasiner. Construire.</p>
              <p style="margin: 5px 0 0 0;">Cette invitation a été envoyée à ${to}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
AssemblrAI - Invitation d'équipe

Bonjour ${employeeName},

${invitedBy} vous a invité à rejoindre l'équipe ${businessName} sur AssemblrAI !

${position ? `Poste : ${position}` : ''}
${department ? `Département : ${department}` : ''}

Qu'est-ce qu'AssemblrAI ?
AssemblrAI est une plateforme innovante qui utilise l'IA pour identifier les produits ménagers, fournir des liens d'achat et générer des instructions d'assemblage étape par étape.

Prochaines étapes :
1. Contactez ${invitedBy} pour recevoir vos informations de connexion
2. Téléchargez l'application AssemblrAI
3. Consultez votre tableau de bord d'équipe
4. Commencez à collaborer !

Cordialement,
L'équipe AssemblrAI
      `
    };
  } else {
    // English template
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
            .highlight { background: #f8f9fa; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AssemblrAI</h1>
              <p style="margin: 0; opacity: 0.9;">Scan. Shop. Build.</p>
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
              
              <div class="highlight">
                <h3 style="margin-top: 0;">What is AssemblrAI?</h3>
                <p>AssemblrAI is an innovative platform that uses AI to identify household products, provide purchase links, and generate step-by-step assembly instructions. Your team will use our VILS system for inventory management and logistics coordination.</p>
              </div>
              
              <h3>Next Steps:</h3>
              <ol>
                <li>Contact ${invitedBy} to receive your login credentials</li>
                <li>Download the AssemblrAI app on your device</li>
                <li>Check out your team dashboard and assigned AI systems</li>
                <li>Start collaborating with your team!</li>
              </ol>
              
              <p>If you have any questions, feel free to reach out to ${invitedBy} or our support team.</p>
              
              <p>We're excited to have you join the AssemblrAI family!</p>
              
              <p>Best regards,<br>The AssemblrAI Team</p>
            </div>
            
            <div class="footer">
              <p>AssemblrAI - Scan. Shop. Build.</p>
              <p style="margin: 5px 0 0 0;">This invitation was sent to ${to}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
AssemblrAI - Team Invitation

Hello ${employeeName},

${invitedBy} has invited you to join the ${businessName} team on AssemblrAI!

${position ? `Position: ${position}` : ''}
${department ? `Department: ${department}` : ''}

What is AssemblrAI?
AssemblrAI is an innovative platform that uses AI to identify household products, provide purchase links, and generate step-by-step assembly instructions.

Next Steps:
1. Contact ${invitedBy} to receive your login credentials
2. Download the AssemblrAI app
3. Check out your team dashboard
4. Start collaborating!

Best regards,
The AssemblrAI Team
      `
    };
  }
}

export async function sendEmployeeInvitationEmail(options: EmployeeInvitationEmailOptions): Promise<boolean> {
  console.log('🚀 sendEmployeeInvitationEmail called with:', {
    to: options.to,
    employeeName: options.employeeName,
    businessName: options.businessName,
    language: options.language
  });
  
  const emailContent = generateEmployeeInvitationEmail(options);
  console.log('📧 Generated invitation email content, calling sendEmail...');
  
  const result = await sendEmail(emailContent);
  console.log('📧 sendEmail returned:', result);
  
  return result;
}