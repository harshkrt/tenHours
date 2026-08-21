import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendPasswordResetEmail = async (email: string, name: string, resetUrl: string) => {
    try {
        await resend.emails.send({
            from: `${process.env.SENDER_NAME} <${process.env.SENDER_EMAIL}>`,
            to: [email],
            subject: 'Reset your Ten Hours password',
            html: `
                <html>
                    <body>
                        <h2>Hello ${name},</h2>
                        <p>We received a request to reset your password. Click the link below to choose a new one:</p>
                        <p><a href="${resetUrl}">${resetUrl}</a></p>
                        <p>This link is valid for 30 minutes. If you did not request this, please ignore this email.</p>
                    </body>
                </html>`,
        });
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw new Error('Failed to send password reset email');
    }
};
