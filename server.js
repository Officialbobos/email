// server.js
// This Node.js script sets up a backend server to handle sending emails
dx// using Gmail's SMTP server via Nodemailer.

// Import necessary modules
const express = require('express'); // Web framework for Node.js
const nodemailer = require('nodemailer'); // Library for sending emails
const bodyParser = require('body-parser'); // Middleware to parse request bodies
const cors = require('cors'); // Middleware to enable Cross-Origin Resource Sharing

// Load environment variables from a .env file
// You'll need to install 'dotenv' package: npm install dotenv
// And create a .env file in the same directory as this server.js file.
require('dotenv').config();

// Initialize the Express application
const app = express();
const port = process.env.PORT || 3000; // Server port, defaults to 3000

// Middleware setup
// Enable CORS for all origins (for development, restrict in production)
app.use(cors());
// Parse JSON request bodies
app.use(bodyParser.json());

// Create a Nodemailer transporter using Gmail SMTP
// IMPORTANT: Use environment variables for sensitive information like email and app password.
// Create a .env file in the same directory as this server.js file with:
// GMAIL_USER=your_gmail_address@gmail.com
// GMAIL_APP_PASSWORD=your_generated_app_password
const transporter = nodemailer.createTransport({
    service: 'gmail', // Use 'gmail' for Gmail SMTP
    auth: {
        user: process.env.GMAIL_USER, // Your Gmail address (from .env)
        pass: process.env.GMAIL_APP_PASSWORD // Your Gmail App Password (from .env)
    }
});

// Define the API endpoint for sending emails
app.post('/api/send-email', async (req, res) => {
    // Extract email data from request body. Now correctly accepting 'bcc'.
    const { to, bcc, subject, text, html } = req.body;

    // Basic validation: 'subject' is always required. At least one of 'to' or 'bcc' is required.
    // And either 'text' or 'html' is required.
    if (!subject || (!to && !bcc) || (!text && !html)) {
        return res.status(400).json({ message: 'Missing required email fields (subject, at least one of "to" or "bcc", and either "text" or "html").' });
    }

    // Email options
    const mailOptions = {
        // Set the sender name to "Publisher's Clearing House" while using the Gmail user as the actual email address.
        from: `"Publisher's Clearing House" <${process.env.GMAIL_USER}>`, // Sender address and name
        to: to,                      // Primary recipient(s) (optional, if bcc is used)
        bcc: bcc,                    // Blind Carbon Copy recipient(s) - This is what the frontend sends
        subject: subject,            // Subject line
        text: text,                  // Plain text body (optional, but good fallback)
        html: html                   // HTML body (optional, but preferred for rich content)
    };

    try {
        // Send the email
        await transporter.sendMail(mailOptions);
        console.log(`Email sent with subject: "${subject}" to TO: ${to || 'N/A'}, BCC: ${bcc || 'N/A'}`);
        res.status(200).json({ message: 'Email sent successfully!' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Failed to send email.', error: error.message });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Node.js email backend listening at http://localhost:${port}`);
    console.log('Ensure you have a .env file with GMAIL_USER and GMAIL_APP_PASSWORD.');
});

/*
// Instructions to run this backend:

1.  **Initialize Node.js project:**
    Open your terminal/command prompt, navigate to your project directory (e.g., `my-gmail-app`), and run:
    `npm init -y`

2.  **Install necessary packages:**
    `npm install express nodemailer body-parser cors dotenv`

3.  **Create `server.js` file:**
    Create a new file named `server.js` (or any name you prefer) in your project directory and paste the code above into it.

4.  **Create `.env` file:**
    In the same directory as `server.js`, create a file named `.env` and add your Gmail credentials:
    ```
    GMAIL_USER=your_gmail_address@gmail.com
    GMAIL_APP_PASSWORD=your_generated_app_password
    ```
    **How to get a Gmail App Password:**
    * Go to your Google Account.
    * Click on "Security" in the left navigation panel.
    * Under "How you sign in to Google", click on "2-Step Verification" (if it's not on, you'll need to enable it first).
    * Scroll down and click on "App passwords".
    * Select "Mail" for the app and "Other (Custom name)" for the device. Give it a name like "Gmail Clone App".
    * Click "Generate". Google will display a 16-character password. **Copy this password immediately**, as you won't see it again. This is your `GMAIL_APP_PASSWORD`.

5.  **Run the backend server:**
    In your terminal, run:
    `node server.js`
    You should see a message like: `Node.js email backend listening at http://localhost:${port}`

6.  **Update your frontend (HTML/JS) `fetch` call:**
    In your `gmail-clone` HTML file, modify the `sendEmailButton` event listener.
    Uncomment the `fetch` call and update the URL to point to your backend:
    `const response = await fetch('http://localhost:3000/api/send-email', { ... });`
    Remember to remove or comment out the simulation logic once you're using the real backend.
*/
