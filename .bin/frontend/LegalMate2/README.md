# LegalMate

LegalMate is a ChatGPT-style web application focused on Indian laws, providing users with an interactive chat interface to ask questions and receive information about legal matters.

## Features

- **Chat Interface**: Engage in conversations about Indian laws with a user-friendly chat window.
- **Message Management**: View a list of messages exchanged between the user and the AI.
- **Responsive Design**: The application is designed to be fully responsive, ensuring a seamless experience on all devices.
- **Local Storage**: User settings and chat history are saved using local storage for convenience.
- **API Simulation**: Simulated API calls to fetch relevant legal information.

## Project Structure

```
LegalMate
├── public
│   └── index.html
├── src
│   ├── index.js
│   ├── App.js
│   ├── components
│   │   ├── ChatWindow.js
│   │   ├── MessageList.js
│   │   ├── MessageInput.js
│   │   └── Sidebar.js
│   ├── contexts
│   │   └── ChatContext.js
│   ├── hooks
│   │   └── useLocalStorage.js
│   ├── services
│   │   └── api.js
│   ├── utils
│   │   └── format.js
│   ├── styles
│   │   ├── globals.css
│   │   └── components.css
│   └── data
│       └── samplePrompts.js
├── package.json
├── .gitignore
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd LegalMate
   ```

3. Install the dependencies:
   ```
   npm install
   ```

4. Start the development server:
   ```
   npm start
   ```

## Usage

- Open your browser and navigate to `http://localhost:3000` to access the application.
- Use the chat interface to ask questions related to Indian laws.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License

This project is licensed under the MIT License. See the LICENSE file for details.