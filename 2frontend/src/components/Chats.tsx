import React, { useState, useEffect } from "react";
import { gql } from "@apollo/client";
import { useQuery, useMutation, useSubscription } from "@apollo/client/react";
import styles from "./Chat.module.css"; // Import CSS module

interface Message {
  id: string;
  user: string;
  content: string;
  createdAt: string;
}

interface GetMessagesData {
  messages: Message[];
}

interface MessagePostedData {
  messagePosted: Message;
}

const GET_MESSAGES = gql`
  query GetMessages {
    messages {
      id
      user
      content
      createdAt
    }
  }
`;

const MESSAGE_POSTED = gql`
  subscription OnMessagePosted {
    messagePosted {
      id
      user
      content
      createdAt
    }
  }
`;

const POST_MESSAGE = gql`
  mutation PostMessage($user: String!, $content: String!) {
    postMessage(user: $user, content: $content) {
      id
      user
      content
      createdAt
    }
  }
`;

const Chat: React.FC = () => {
  const { data, loading, error } = useQuery<GetMessagesData>(GET_MESSAGES);
  const { data: subscriptionData, error: subscriptionError } =
    useSubscription<MessagePostedData>(MESSAGE_POSTED);

  useEffect(() => {
    if (subscriptionError) {
      console.error("Subscription error:", subscriptionError);
    }
  }, [subscriptionError]);

  const [postMessage] = useMutation<
    { postMessage: Message },
    { user: string; content: string }
  >(POST_MESSAGE);

  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState("Receiver");

  useEffect(() => {
    if (data?.messages) {
      setMessages(data.messages);
    }
  }, [data]);

  useEffect(() => {
    if (subscriptionData?.messagePosted) {
      setMessages((prev) => {
        if (prev.some((msg) => msg.id === subscriptionData.messagePosted.id)) {
          return prev; // Prevent duplicates
        }
        return [...prev, subscriptionData.messagePosted];
      });
    }
  }, [subscriptionData]);

  const submitMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    postMessage({ variables: { user, content: message } });
    setMessage("");
  };

  if (loading) return <div className={styles.loading}>Loading messages...</div>;
  if (error) return <div className={styles.error}>Error loading messages.</div>;

  return (
    <div className={styles.chatContainer}>
      <h2 className={styles.chatTitle}>💬  Chatbox</h2>
      <div className={styles.messagesList} role="log" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.messageItem} ${
              msg.user === user ? styles.myMessage : styles.otherMessage
            }`}
          >
            <div className={styles.messageBubble}>
              <p className={styles.messageText}>{msg.content}</p>
              <small className={styles.timestamp}>
                {new Date(msg.createdAt).toLocaleTimeString()}
              </small>
            </div>
          </div>
        ))}
      </div>
      <form
        onSubmit={submitMessage}
        className={styles.messageForm}
        aria-label="Send new message"
      >
        <input
          aria-label="Your name"
          placeholder="Your name"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          className={styles.inputName}
        />
        <input
          aria-label="Type your message"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={styles.inputMessage}
        />
        <button type="submit" className={styles.sendButton}>
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;
