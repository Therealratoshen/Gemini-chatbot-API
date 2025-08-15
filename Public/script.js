// Get references to the DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Variable to hold the 'Thinking...' message element so we can update it later
let thinkingMessageElement = null;

/**
 * Appends a message to the chat box.
 * @param {string} sender - 'user' or 'bot' to apply appropriate styling.
 * @param {string} text - The content of the message.
 * @returns {HTMLElement} The created message div element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender); // Adds classes for CSS styling (e.g., 'message', 'user', 'bot')
  msg.textContent = text; // Set the text content of the message

  chatBox.appendChild(msg); // Add the message to the chat box
  chatBox.scrollTop = chatBox.scrollHeight; // Automatically scroll to the bottom of the chat

  return msg; // Return the element, especially useful for the 'thinking' message
}

/**
 * Replaces the content of the 'Thinking...' message with the actual bot reply or an error.
 * If the 'thinkingMessageElement' isn't found (which shouldn't happen if flow is correct),
 * it will append a new message as a fallback.
 * @param {string} sender - 'bot'
 * @param {string} text - The new text content for the message.
 */
function replaceThinkingMessage(sender, text) {
  if (thinkingMessageElement) {
    // If the thinking message element exists, update its text content directly
    thinkingMessageElement.textContent = text;
    // Optional: If you had a specific CSS class for 'thinking' state, remove it here
    // thinkingMessageElement.classList.remove('thinking-state');
  } else {
    // Fallback: If for some reason the 'thinking' element was not captured, append a new message
    appendMessage(sender, text);
  }
  chatBox.scrollTop = chatBox.scrollHeight; // Ensure scroll to bottom after update
}

/**
 * Sends the user's message to the backend API and handles the bot's response.
 * @param {string} userMessage - The message sent by the user.
 */
async function getBotReply(userMessage) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST', // As per your backend specification
      headers: {
        'Content-Type': 'application/json', // Indicate that we are sending JSON data
      },
      body: JSON.stringify({
        // Format the body as expected by your backend API
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    // Check if the HTTP response was successful (status code 200-299)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json(); // Parse the JSON response from the backend

    // Check if the 'result' property exists in the response data
    if (data.result) {
      replaceThinkingMessage('bot', data.result); // Update with the AI's reply
    } else {
      // If 'result' property is missing, indicate no response
      replaceThinkingMessage('bot', 'Sorry, no response received.');
    }
  } catch (error) {
    // Catch any network errors or errors thrown during the fetch/response processing
    console.error('Failed to get response from server:', error);
    replaceThinkingMessage('bot', 'Failed to get response from server.');
  }
}

// Event listener for the form submission
form.addEventListener('submit', async function (e) {
  e.preventDefault(); // Prevent the default form submission behavior (page reload)

  const userMessage = input.value.trim(); // Get the user's input and remove leading/trailing whitespace

  // If the input is empty, do nothing
  if (!userMessage) {
    return;
  }

  // 1. Add the user's message to the chat box
  appendMessage('user', userMessage);

  // Clear the input field immediately after sending the message
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message and store its reference
  thinkingMessageElement = appendMessage('bot', 'Thinking...');

  // 3. Send the user's message to the backend and await the reply
  // This will handle replacing the 'Thinking...' message
  await getBotReply(userMessage);
});