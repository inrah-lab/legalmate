import React, { useContext } from "react";
import { ChatContext } from "../contexts/ChatContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import "../styles/components.css";

const ChatWindow = () => {
  const { messages } = useContext(ChatContext);

  return (
    <div className="chat-window">
      <MessageList messages={messages} />
      <MessageInput />
    </div>
  );
};

export default ChatWindow;
