// netlify/functions/send-email.js
// This file contains a Netlify Function to handle sending emails
// using Gmail's SMTP server via Nodemailer.

// Import necessary modules
const nodemailer = require('nodemailer'); // Library for sending emails

// IMPORTANT: Environment variables (GMAIL_USER, GMAIL_APP_PASSWORD)
// must be set directly in your Netlify site settings under
// Site settings > Build & deploy > Environment variables.
// Do NOT include a .env file in your Netlify deployment for functions.

// Create a Nodemailer transporter using Gmail SMTP
// The environment variables will be available in the Netlify Function runtime.
const transporter = nodemailer.createTransport({
    service: 'gmail', // Use 'gmail' for Gmail SMTP
    auth: {
        user: process.env.GMAIL_USER,       // Your Gmail address (from Netlify env vars)
        pass: process.env.GMAIL_APP_PASSWORD // Your Gmail App Password (from Netlify env vars)
    }
});

// The main handler for the Netlify Function
exports.handler = async (event, context) => {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: 'Method Not Allowed' }),
            headers: { 'Content-Type': 'application/json' },
        };
    }

    // Parse the request body
    let body;
    try {
        body = JSON.parse(event.body);
    } catch (error) {
        console.error('Failed to parse request body:', error);
        return {
            statusCode: 400,
            body: JSON.stringify({ message: 'Invalid JSON in request body.' }),
            headers: { 'Content-Type': 'application/json' },
        };
    }

    // Extract email data from request body
    const { to, bcc, subject, text, html } = body;

    // Basic validation: 'subject' is always required. At least one of 'to' or 'bcc' is required.
    // And either 'text' or 'html' is required.
    if (!subject || (!to && !bcc) || (!text && !html)) {
        console.error('Validation Error: Missing required email fields.', { subject, to, bcc, hasText: !!text, hasHtml: !!html });
        return {
            statusCode: 400,
            body: JSON.stringify({ message: 'Missing required email fields (subject, at least one of "to" or "bcc", and either "text" or "html").' }),
            headers: { 'Content-Type': 'application/json' },
        };
    }

    // Email options
    const mailOptions = {
        // Set the sender name to "Publisher's Clearing House" while using the Gmail user as the actual email address.
        from: `"Publisher's Clearing House" <${process.env.GMAIL_USER}>`, // Sender address and name
        to: to,                      // Primary recipient(s) (optional, if bcc is used)
        bcc: bcc,                    // Blind Carbon Copy recipient(s)
        subject: subject,            // Subject line
        text: text,                  // Plain text body (optional, but good fallback)
        html: html                   // HTML body (optional, but preferred for rich content)
    };

    try {
        // Send the email
        await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to TO: ${to || 'N/A'}, BCC: ${bcc || 'N/A'} with subject: "${subject}"`);
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Email sent successfully!' }),
            headers: { 'Content-Type': 'application/json' },
        };
    } catch (error) {
        console.error('Error sending email via Nodemailer:', error); // Log the full Nodemailer error
        return {
            statusCode: 500,
            body: JSON.stringify({
                message: 'Failed to send email due to server error.',
                error: error.message, // Include the error message from Nodemailer
                code: error.code || 'UNKNOWN_ERROR' // Include error code if available
            }),
            headers: { 'Content-Type': 'application/json' },
        };
    }
};
