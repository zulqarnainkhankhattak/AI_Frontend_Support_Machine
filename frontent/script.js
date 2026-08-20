const chatMessages = document.getElementById("chatMessages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const chatHistory = document.getElementById("chatHistory");


// =========================
// Local Storage Keys
// =========================

const CHAT_HISTORY_KEY = "frontendSupportChatHistory";
const THEME_KEY = "frontendSupportTheme";


// =========================
// Send Message
// =========================

async function sendMessage() {

    const message = messageInput.value.trim();

    if (!message) {
        return;
    }

    const welcomeScreen =
        document.querySelector(".welcome-screen");

    if (welcomeScreen) {
        welcomeScreen.remove();
    }

    addMessage("user", message);

    messageInput.value = "";
    messageInput.style.height = "auto";

    addHistoryItem(message);

    saveChatMessage("user", message);

    sendBtn.disabled = true;
    sendBtn.innerHTML = "Thinking...";


    try {

        const response = await fetch(
            "http://localhost:8000/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error || "Something went wrong."
            );
        }


        addMessage(
            "ai",
            data.response
        );

        saveChatMessage(
            "ai",
            data.response
        );


    } catch (error) {

        const errorMessage =
            "Sorry, I could not connect to the AI server.\n\n" +
            "Please make sure the backend server is running.";

        addMessage(
            "ai",
            errorMessage
        );

        saveChatMessage(
            "ai",
            errorMessage
        );

        console.error(error);

    } finally {

        sendBtn.disabled = false;

        sendBtn.innerHTML = `
            <span>Send</span>
            <span>➤</span>
        `;
    }
}


// =========================
// Add Message
// =========================

function addMessage(type, text) {

    const message =
        document.createElement("div");

    message.className =
        `message ${type}`;


    const avatar =
        document.createElement("div");

    avatar.className =
        "message-avatar";

    avatar.textContent =
        type === "user"
            ? "YOU"
            : "AI";


    const content =
        document.createElement("div");

    content.className =
        "message-content";


    const role =
        document.createElement("div");

    role.className =
        "message-role";

    role.textContent =
        type === "user"
            ? "You"
            : "Frontend Support AI";


    const messageText =
        document.createElement("div");

    messageText.className =
        "message-text";


    messageText.innerHTML =
        formatAIResponse(text);


    content.appendChild(role);
    content.appendChild(messageText);

    message.appendChild(avatar);
    message.appendChild(content);

    chatMessages.appendChild(message);


    chatMessages.scrollTop =
        chatMessages.scrollHeight;
}


// =========================
// Format AI Response
// =========================

function formatAIResponse(text) {

    const escaped =
        text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");


    const formatted =
        escaped.replace(
            /```(\w+)?\n?([\s\S]*?)```/g,
            function (
                match,
                language,
                code
            ) {

                const lang =
                    language || "code";


                return `
                    <div class="code-block">

                        <div class="code-header">

                            <span class="code-language">
                                ${lang}
                            </span>

                            <button
                                class="copy-code"
                                onclick="copyCode(this)"
                            >
                                Copy
                            </button>

                        </div>

                        <pre><code>${code.trim()}</code></pre>

                    </div>
                `;
            }
        );


    return formatted.replace(
        /\n/g,
        "<br>"
    );
}


// =========================
// Copy Code
// =========================

function copyCode(button) {

    const code =
        button
            .closest(".code-block")
            .querySelector("code")
            .innerText;


    navigator.clipboard.writeText(code);


    const originalText =
        button.textContent;


    button.textContent =
        "Copied!";


    setTimeout(() => {

        button.textContent =
            originalText;

    }, 1500);
}


// =========================
// Chat History Sidebar
// =========================

function addHistoryItem(message) {

    const item =
        document.createElement("div");

    item.className =
        "history-item";


    let title =
        message;


    if (title.length > 30) {

        title =
            title.substring(0, 30) +
            "...";
    }


    item.textContent =
        title;


    chatHistory.prepend(item);
}


// =========================
// Save Chat Message
// =========================

function saveChatMessage(type, text) {

    const history =
        JSON.parse(
            localStorage.getItem(
                CHAT_HISTORY_KEY
            ) || "[]"
        );


    history.push({
        type: type,
        text: text
    });


    localStorage.setItem(
        CHAT_HISTORY_KEY,
        JSON.stringify(history)
    );
}


// =========================
// Load Chat History
// =========================

function loadChatHistory() {

    const history =
        JSON.parse(
            localStorage.getItem(
                CHAT_HISTORY_KEY
            ) || "[]"
        );


    if (history.length === 0) {

        return;
    }


    const welcomeScreen =
        document.querySelector(".welcome-screen");


    if (welcomeScreen) {
        welcomeScreen.remove();
    }


    history.forEach(message => {

        addMessage(
            message.type,
            message.text
        );

    });


    const firstUserMessage =
        history.find(
            message =>
                message.type === "user"
        );


    if (firstUserMessage) {

        addHistoryItem(
            firstUserMessage.text
        );
    }
}


// =========================
// New Chat
// =========================

function startNewChat() {

    chatMessages.innerHTML = `
        <div class="welcome-screen">

            <div class="welcome-icon">
                &lt;/&gt;
            </div>

            <h2>
                Build better frontend code.
            </h2>

            <p>
                Ask me to create, explain, debug or improve your
                HTML, CSS, JavaScript and Tailwind CSS code.
            </p>

            <div class="suggestions">

                <button class="suggestion">
                    Create a responsive navbar
                </button>

                <button class="suggestion">
                    Build a modern login page
                </button>

                <button class="suggestion">
                    Fix my JavaScript code
                </button>

                <button class="suggestion">
                    Create a Tailwind dashboard
                </button>

            </div>

        </div>
    `;


    chatHistory.innerHTML = "";


    localStorage.removeItem(
        CHAT_HISTORY_KEY
    );


    attachSuggestionEvents();
}


// =========================
// Suggestions
// =========================

function attachSuggestionEvents() {

    const buttons =
        document.querySelectorAll(
            ".suggestion"
        );


    buttons.forEach(button => {

        button.onclick = () => {

            messageInput.value =
                button.textContent.trim();

            messageInput.focus();
        };

    });
}


// =========================
// Theme
// =========================

function setTheme(theme) {

    const isLight =
        theme === "light";


    document.body.classList.toggle(
        "light-theme",
        isLight
    );


    localStorage.setItem(
        THEME_KEY,
        isLight ? "light" : "dark"
    );


    updateThemeButton(
        isLight ? "light" : "dark"
    );
}


// =========================
// Update Theme Button
// =========================

function updateThemeButton(theme) {

    const themeToggle =
        document.getElementById(
            "themeToggle"
        );


    if (!themeToggle) {
        return;
    }


    if (theme === "light") {

        themeToggle.textContent =
            "☀️";

        themeToggle.title =
            "Switch to Dark Theme";

    } else {

        themeToggle.textContent =
            "🌙";

        themeToggle.title =
            "Switch to Light Theme";
    }
}


// =========================
// Load Theme
// =========================

function loadTheme() {

    const savedTheme =
        localStorage.getItem(
            THEME_KEY
        );


    const theme =
        savedTheme === "light"
            ? "light"
            : "dark";


    setTheme(theme);
}


// =========================
// Theme Toggle
// =========================

function attachThemeEvent() {

    const themeToggle =
        document.getElementById(
            "themeToggle"
        );


    if (!themeToggle) {
        return;
    }


    themeToggle.onclick = () => {

        const isLight =
            document.body.classList.contains(
                "light-theme"
            );


        if (isLight) {

            setTheme("dark");

        } else {

            setTheme("light");
        }
    };
}


// =========================
// Frameworks
// =========================

function attachFrameworkEvents() {

    const frameworkButtons =
        document.querySelectorAll(
            ".framework-item"
        );


    frameworkButtons.forEach(button => {

        button.onclick = () => {

            const framework =
                button.textContent.trim();


            messageInput.value =
                `Help me with ${framework}`;


            messageInput.focus();

        };

    });
}


// =========================
// Send Button
// =========================

sendBtn.addEventListener(
    "click",
    sendMessage
);


// =========================
// Enter Key
// =========================

messageInput.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendMessage();
        }
    }
);


// =========================
// New Chat Button
// =========================

newChatBtn.addEventListener(
    "click",
    startNewChat
);


// =========================
// Auto Resize
// =========================

messageInput.addEventListener(
    "input",
    () => {

        messageInput.style.height =
            "auto";


        messageInput.style.height =
            Math.min(
                messageInput.scrollHeight,
                150
            ) + "px";
    }
);


// =========================
// Initial Setup
// =========================

loadTheme();

loadChatHistory();

attachSuggestionEvents();

attachThemeEvent();

attachFrameworkEvents();