import nodemailer from 'nodemailer';
export async function sendEmail({
    from = process.env.APP_EMAIL,
    to = "",
    cc = "",
    bcc = "",
    subject = "Saraha APP",
    text = "",
    html = "",
    attachments = []
} = {}) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.APP_EMAIL,
            pass: process.env.APP_PASSWORD,
        },
    });
    const info = await transporter.sendMail({
        from: `White Hat  ${from}`,
        to, cc, bcc, subject, text, html, attachments,
    });
}
