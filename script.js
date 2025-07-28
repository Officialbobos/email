// script.js
// This script handles the frontend logic for the Gmail clone interface.

// Initialize emails as an empty array.
// Sent emails will be added to this array and displayed in the inbox.
const emails = [];

// Track the currently active email category (e.g., 'inbox', 'sent', 'starred')
let currentActiveCategory = 'inbox'; // Default to 'inbox'

// IMPORTANT: Replace with your actual Gmail user from the .env file for simulation purposes.
// In a real application, this would be dynamically fetched or handled securely.
const APP_GMAIL_USER = "Swp.publishersclearinghouse@gmail.com"; // <--- REPLACE THIS WITH YOUR GMAIL_USER EMAIL

// IMPORTANT: YOU MUST REPLACE THIS WITH THE PUBLIC URL OF YOUR DEPLOYED NODE.JS BACKEND API ENDPOINT.
// This is NOT your Netlify frontend URL directly.
//
// OPTION 1 (Local Development):
// If your server.js is running on your local machine:
// const BACKEND_API_URL = "http://localhost:3000/api/send-email";
//
// OPTION 2 (Deployed Backend - RECOMMENDED for Netlify frontend):
// If you deploy your server.js to a service like Render.com or Heroku:
// Example: "https://your-backend-app-name.render.com/api/send-email"
//
// OPTION 3 (Netlify Function - requires refactoring server.js into a function):
// If you refactor your server.js into a Netlify Function named 'send-email':
// const BACKEND_API_URL = "https://gmail-s.netlify.app/.netlify/functions/send-email";
//
// CHOOSE ONE OF THE ABOVE AND REPLACE THE LINE BELOW:
const BACKEND_API_URL = "https://gmail-s.netlify.app/.netlify/functions/send-email"; // Updated for Netlify Functions

// Declare variables globally, but assign them inside the DOMContentLoaded listener
let emailList;
let composeButton;
let composeModal;
let closeModalButton;
let searchInput;
let sidebarItems;
let sendEmailButton;
let composeRecipients;
let composeSubject;
let composeMessage;
let messageBox;

let mainContentArea;
let emailView;
let emailViewSender;
let emailViewSubject;
let emailViewBody;
let emailViewTime;
let backToInboxButton;


/**
 * Displays a temporary message box notification.
 * @param {string} message - The message to display.
 * @param {number} duration - The duration in milliseconds for which the message is visible.
 */
function showMessageBox(message, duration = 3000) {
    messageBox.textContent = message;
    messageBox.classList.add('show');
    setTimeout(() => {
        messageBox.classList.remove('show');
    }, duration);
}

/**
 * Renders the list of emails into the emailList container based on the currentActiveCategory.
 */
function renderEmails() {
    emailList.innerHTML = ''; // Clear existing emails
    let emailsToDisplay = [];

    // Filter emails based on the currently active category
    if (currentActiveCategory === 'inbox') {
        // "Inbox" displays all emails (including sent ones by 'Me' and simulated incoming)
        emailsToDisplay = emails;
    } else if (currentActiveCategory === 'sent') {
        // "Sent" displays only emails categorized as 'sent' (i.e., sent by 'Me')
        emailsToDisplay = emails.filter(email => email.category === 'sent');
    } else if (currentActiveCategory === 'starred') {
        // "Starred" displays only emails marked as starred
        emailsToDisplay = emails.filter(email => email.starred);
    }
    // Add more conditions here for other categories like 'drafts', etc.

    // Sort emails by time (most recent first)
    emailsToDisplay.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));


    // Display a message if no emails are found for the current category
    if (emailsToDisplay.length === 0) {
        const noEmailsMessage = document.createElement('div');
        noEmailsMessage.classList.add('text-center', 'text-gray-500', 'py-8');
        noEmailsMessage.textContent = `No messages in this ${currentActiveCategory} folder. Send a new message!`;
        emailList.appendChild(noEmailsMessage);
        return;
    }

    // Render each email row
    emailsToDisplay.forEach(email => {
        const emailRow = document.createElement('div');
        emailRow.classList.add(
            'email-row',
            'flex', 'items-center', 'py-3', 'px-6', 'border-b', 'border-gray-200',
            'cursor-pointer', 'hover:bg-gray-50', 'relative', 'transition-all', 'duration-150', 'ease-in-out'
        );

        // Add styling for unread emails
        if (!email.read) {
            emailRow.classList.add('font-semibold', 'text-gray-900');
        } else {
            emailRow.classList.add('text-gray-700');
        }

        emailRow.innerHTML = `
            <div class="flex items-center space-x-4 flex-shrink-0">
                <input type="checkbox" class="form-checkbox h-4 w-4 text-blue-600 rounded focus:ring-blue-500">
                <button class="star-button text-gray-400 hover:text-yellow-500 ${email.starred ? 'text-yellow-500' : ''}">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                </button>
            </div>
            <div class="w-48 flex-shrink-0 truncate ${!email.read ? 'font-bold' : ''}">${email.sender}</div>
            <div class="flex-grow truncate mx-4">
                <span class="${!email.read ? 'font-bold' : ''}">${email.subject}</span> - <span class="text-gray-500">${email.body}</span>
            </div>
            <div class="text-xs text-gray-500 flex-shrink-0">${email.time}</div>
        `;
        emailList.appendChild(emailRow);

        // Add event listener for starring/unstarring
        const starButton = emailRow.querySelector('.star-button');
        starButton.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent email row click event
            email.starred = !email.starred; // Toggle starred status
            starButton.classList.toggle('text-yellow-500', email.starred);
            starButton.classList.toggle('text-gray-400', !email.starred);
            // Re-render emails if currently in 'starred' view to reflect changes immediately
            if (currentActiveCategory === 'starred') {
                renderEmails();
            }
        });

        // Event listener to open email content
        emailRow.addEventListener('click', () => {
            if (!email.read) {
                email.read = true;
                emailRow.classList.remove('font-semibold', 'text-gray-900');
                emailRow.classList.add('text-gray-700');
            }
            displayEmailContent(email); // Call function to display email
        });
    });
}

/**
 * Displays the full content of a selected email.
 * @param {Object} email - The email object to display.
 */
function displayEmailContent(email) {
    // Hide the email list and show the email view
    emailList.classList.add('hidden');
    emailView.classList.remove('hidden');
    mainContentArea.classList.add('flex-col'); // Ensure flex-col for proper layout

    // Populate the email view with content
    emailViewSubject.textContent = email.subject;
    emailViewSender.textContent = email.sender;
    emailViewTime.textContent = email.time;
    emailViewBody.innerHTML = email.body.replace(/\n/g, '<br>'); // Preserve line breaks
}

/**
 * Filters emails based on search input.
 */
function filterEmails() {
    const searchTerm = searchInput.value.toLowerCase();
    const filtered = emails.filter(email =>
        email.sender.toLowerCase().includes(searchTerm) ||
        email.subject.toLowerCase().includes(searchTerm) ||
        email.body.toLowerCase().includes(searchTerm)
    );
    renderEmails(filtered); // Re-render with filtered results
}

// Event Listeners - All moved inside DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    // Get references to DOM elements
    emailList = document.getElementById('email-list');
    composeButton = document.getElementById('compose-button');
    composeModal = document.getElementById('compose-modal');
    closeModalButton = document.getElementById('close-modal');
    searchInput = document.getElementById('search-input');
    sidebarItems = document.querySelectorAll('.sidebar-item');
    sendEmailButton = document.getElementById('send-email-button');
    composeRecipients = document.getElementById('compose-recipients');
    composeSubject = document.getElementById('compose-subject');
    composeMessage = document.getElementById('compose-message');
    messageBox = document.getElementById('message-box');

    mainContentArea = document.querySelector('main');
    emailView = document.getElementById('email-view');
    emailViewSender = document.getElementById('email-view-sender');
    emailViewSubject = document.getElementById('email-view-subject');
    emailViewBody = document.getElementById('email-view-body');
    emailViewTime = document.getElementById('email-view-time');
    backToInboxButton = document.getElementById('back-to-inbox');

    // --- Debugging logs (keep these for now) ---
    console.log('DOM elements initialized:');
    console.log('composeModal:', composeModal);
    console.log('backToInboxButton:', backToInboxButton);
    // --- End Debugging logs ---

    renderEmails(); // Initial render of all emails (will be empty initially)

    // Add event listeners with null checks
    if (composeButton) {
        composeButton.addEventListener('click', () => {
            if (composeModal) { // Ensure composeModal is not null before using
                composeModal.classList.remove('hidden');
            }
            composeRecipients.value = '';
            composeSubject.value = '';
            composeMessage.value = '';
            composeRecipients.placeholder = 'Recipients (comma-separated for multiple)';
        });
    } else {
        console.error('Compose button not found!');
    }

    if (closeModalButton) {
        closeModalButton.addEventListener('click', () => {
            if (composeModal) { // Ensure composeModal is not null before using
                composeModal.classList.add('hidden');
            }
        });
    } else {
        console.error('Close modal button not found!');
    }

    if (composeModal) {
        composeModal.addEventListener('click', (e) => {
            if (e.target === composeModal) {
                composeModal.classList.add('hidden');
            }
        });
    } else {
        console.error('Compose modal not found for overlay click listener!');
    }

    if (backToInboxButton) {
        backToInboxButton.addEventListener('click', () => {
            if (emailView) { // Ensure emailView is not null before using
                emailView.classList.add('hidden');
            }
            if (emailList) { // Ensure emailList is not null before using
                emailList.classList.remove('hidden');
            }
            if (mainContentArea) { // Ensure mainContentArea is not null before using
                mainContentArea.classList.remove('flex-col');
            }
            renderEmails();
        });
    } else {
        console.error('Back to inbox button not found!');
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterEmails);
    } else {
        console.error('Search input not found!');
    }

    if (sidebarItems.length > 0) {
        sidebarItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                sidebarItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                const categoryText = item.textContent.trim().split('\n')[0].toLowerCase();
                if (categoryText.includes('inbox')) {
                    currentActiveCategory = 'inbox';
                } else if (categoryText.includes('sent')) {
                    currentActiveCategory = 'sent';
                } else if (categoryText.includes('starred')) {
                    currentActiveCategory = 'starred';
                }
                else {
                    currentActiveCategory = 'inbox';
                }

                console.log('Sidebar item clicked:', categoryText);
                renderEmails();
                searchInput.value = '';
                if (emailView) {
                    emailView.classList.add('hidden');
                }
                if (emailList) {
                    emailList.classList.remove('hidden');
                }
                if (mainContentArea) {
                    mainContentArea.classList.remove('flex-col');
                }
            });
        });
    } else {
        console.error('No sidebar items found!');
    }

    if (sendEmailButton) {
        sendEmailButton.addEventListener('click', async () => {
            const recipients = composeRecipients.value.trim();
            const subject = composeSubject.value.trim();
            const message = composeMessage.value.trim();

            if (recipients === '') {
                showMessageBox('Please enter recipients.');
                return;
            }

            showMessageBox('Sending message...', 2000);

            try {
                const emailHtmlContent = `
                    <div style="font-family: 'Inter', sans-serif; background-color: #f6f8fc; padding: 20px; border-radius: 8px; max-width: 600px; margin: auto; border: 1px solid #e0e0e0;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                                <td style="padding-bottom: 20px; text-align: center;">
                                    <img src="https://i.imgur.com/Qx1VaRd.png" alt="Publisher's Clearing House" style="height: 40px; display: block; margin: 0 auto;">
                                </td>
                            </tr>
                            <tr>
                                <td style="background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                    <h1 style="color: #1a73e8; font-size: 24px; margin-bottom: 20px; text-align: center;">${subject || 'No Subject'}</h1>
                                    <p style="font-size: 16px; line-height: 1.6; color: #333333; margin-bottom: 20px;">
                                        Dear Valued Recipient,
                                    </p>
                                    <p style="font-size: 16px; line-height: 1.6; color: #333333; margin-bottom: 20px;">
                                        ${message.replace(/\n/g, '<br>')}
                                    </p>
                                    <p style="font-size: 16px; line-height: 1.6; color: #333333; margin-bottom: 20px;">
                                        Thank you for your continued support!
                                    </p>
                                    <p style="font-size: 16px; line-height: 1.6; color: #333333;">
                                        Sincerely,<br>
                                        The Publisher's Clearing House Team
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding-top: 20px; text-align: center; font-size: 12px; color: #777777;">
                                    This email was sent from Publisher's Clearing House. Please do not reply to this email.
                                </td>
                            </tr>
                        </table>
                    </div>
                `;

                // Use the dynamically set BACKEND_API_URL
                const response = await fetch(BACKEND_API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        bcc: recipients,
                        subject: subject,
                        text: message,
                        html: emailHtmlContent
                    }),
                });

                // --- Start new logging for response ---
                const responseText = await response.text(); // Get raw response text
                console.log('Raw Backend Response Text:', responseText);
                // --- End new logging for response ---

                if (response.ok) {
                    showMessageBox('Message sent successfully!');
                    const currentTime = new Date();
                    const timeString = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                    emails.unshift({
                        sender: "Me",
                        subject: subject || "(No Subject)",
                        body: message,
                        time: timeString,
                        timestamp: currentTime.getTime(),
                        read: true,
                        starred: false,
                        category: "sent"
                    });

                    const recipientArray = recipients.split(',').map(email => email.trim().toLowerCase());
                    if (recipientArray.includes(APP_GMAIL_USER.toLowerCase())) {
                        emails.unshift({
                            sender: "Me",
                            subject: subject || "(No Subject)",
                            body: message,
                            time: timeString,
                            timestamp: currentTime.getTime() + 1,
                            read: false,
                            starred: false,
                            category: "inbox"
                        });
                    }

                    if (composeModal) {
                        composeModal.classList.add('hidden');
                    }
                    renderEmails();
                } else {
                    // Try to parse JSON, but fall back to raw text if it fails
                    try {
                        const errorData = JSON.parse(responseText); // Parse the raw text
                        showMessageBox(`Failed to send message: ${errorData.message || 'Unknown error'}`);
                    } catch (jsonError) {
                        showMessageBox(`Failed to send message: Server responded with non-JSON error: "${responseText.substring(0, 100)}..."`);
                        console.error('Failed to parse backend error response as JSON:', jsonError);
                    }
                }

            } catch (error) {
                console.error('Error sending email:', error);
                showMessageBox('Error sending message. Please ensure the backend server is running and accessible.');
            }
        });
    } else {
        console.error('Send email button not found!');
    }
});
