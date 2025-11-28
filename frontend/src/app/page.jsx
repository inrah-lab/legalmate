"use client";

import { useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SendHorizonal, Bot, User } from "lucide-react";
import { TypingIndicator } from "@/components/typing-indicator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Logo } from "@/components/icons";
import { sendMessage, setInputValue } from "@/lib/redux/slices/chatSlice";
import ReactMarkdown from "react-markdown";

export default function ChatPage() {
  const dispatch = useDispatch();
  const { messages, isTyping, inputValue } = useSelector((state) => state.chat);
  const scrollAreaRef = useRef(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        "div[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = () => {
    if (inputValue.trim() === "") return;
    dispatch(sendMessage(inputValue));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <div className="flex justify-center items-start h-full p-4">
      <Card className="w-full max-w-3xl h-full flex flex-col shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Logo />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden">
          <ScrollArea className="flex-grow" ref={scrollAreaRef}>
            <div className="space-y-6 pr-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    message.sender === "user" ? "justify-end" : ""
                  }`}
                >
                  {message.sender === "ai" && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot size={20} />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-md rounded-xl px-4 py-3 text-sm shadow-md ${
                      message.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border"
                    }`}
                  >
                    <ReactMarkdown>{message.text}</ReactMarkdown>
                  </div>
                  {message.sender === "user" && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback>
                        <User size={20} />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex items-start gap-3">
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot size={20} />
                    </AvatarFallback>
                  </Avatar>
                  <div className="max-w-md rounded-xl px-4 py-3 text-sm shadow-md bg-card border">
                    <TypingIndicator />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="relative mt-4">
            <Input
              value={inputValue}
              onChange={(e) => dispatch(setInputValue(e.target.value))}
              onKeyPress={handleKeyPress}
              placeholder="Ask about Indian law..."
              className="pr-12 h-12 text-base rounded-full shadow-inner"
              disabled={isTyping}
            />

            <Button
              type="submit"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full h-9 w-9"
              onClick={handleSendMessage}
              disabled={isTyping || !inputValue.trim()}
              aria-label="Send message"
            >
              <SendHorizonal size={20} />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
