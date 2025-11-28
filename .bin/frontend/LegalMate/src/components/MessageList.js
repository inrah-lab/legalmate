import React, { useContext } from "react";
import { ChatContext } from "../contexts/ChatContext";
import "../styles/components.css";
const MessageList = () => {
  const { messages } = useContext(ChatContext);

  return (
    <div className="message-list">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`message ${
            message.sender === "user" ? "user-message" : "ai-message"
          }`}
        >
          <p>{message.text}</p>
        </div>
      ))}
    </div>
  );
};

export default MessageList;
