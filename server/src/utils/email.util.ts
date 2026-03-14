import * as SibApiV3Sdk from '@getbrevo/brevo';

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
apiInstance.setApiKey(SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY || '');

export const sendOTPEmail = async (email: string, name: string, otp: string) => {
    const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

    sendSmtpEmail.subject = "Your One-Time Password (OTP) for Ten Hours";
    sendSmtpEmail.htmlContent = `
        <html>
            <body>
                <h2>Hello ${name},</h2>
                <p>Thank you for registering with BloomCare. Please use the following OTP to verify your email address:</p>
                <h1 style="font-size: 2em; letter-spacing: 5px; margin: 20px 0;">${otp}</h1>
                <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
            </body>
        </html>`;
    sendSmtpEmail.sender = { name: process.env.SENDER_NAME!, email: process.env.SENDER_EMAIL! };
    sendSmtpEmail.to = [{ email, name }];

    try {
        const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
        console.log('Brevo API response:', data);
        console.log(`OTP email sent Successfully.`);
    } catch (error) {
        console.error('Error sending OTP email:', error);
        throw new Error('Failed to send OTP email');
    }
}