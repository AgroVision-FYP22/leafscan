import { BACKEND_URL } from "@env";
import { useKeyboard } from "@react-native-community/hooks";
import { Bot, Send, User } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

type Message = {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
};

const BACKEND = BACKEND_URL || "http://localhost:8000";

// 🔹 Format message text into structured components (paragraphs, lists, etc.)
const formatMessage = (text: string) => {
  const lines = text.split("\n");
  const elements: any[] = [];
  let currentList: any[] = [];
  let listType: string | null = null;

  lines.forEach((line) => {
    // Numbered lists: 1. **Heading** details
    const numberedMatch = line.match(/^(\d+)\.\s\*\*(.*?)\*\*(.*)$/);
    if (numberedMatch) {
      if (listType !== "numbered") {
        if (currentList.length > 0) {
          elements.push({ type: listType, items: currentList });
          currentList = [];
        }
        listType = "numbered";
      }
      currentList.push({
        number: numberedMatch[1],
        bold: numberedMatch[2],
        rest: numberedMatch[3],
      });
      return;
    }

    // Bullet points: ***Heading:*** details
    const bulletMatch = line.match(/^\*\*\*(.*?):?\*\*(.*)$/);
    if (bulletMatch) {
      if (listType !== "bullet") {
        if (currentList.length > 0) {
          elements.push({ type: listType, items: currentList });
          currentList = [];
        }
        listType = "bullet";
      }
      currentList.push({
        bold: bulletMatch[1],
        rest: bulletMatch[2],
      });
      return;
    }

    // Flush list if a normal line appears
    if (currentList.length > 0) {
      elements.push({ type: listType, items: currentList });
      currentList = [];
      listType = null;
    }

    // Normal paragraph
    if (line.trim()) {
      elements.push({ type: "paragraph", text: line });
    }
  });

  // Push any remaining list
  if (currentList.length > 0) {
    elements.push({ type: listType, items: currentList });
  }

  return elements;
};

// 🔹 Render bold text (**...**)
const renderBoldText = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <Text key={i} style={{ fontWeight: "bold" }}>
          {part.slice(2, -2)}
        </Text>
      );
    }
    return <Text key={i}>{part}</Text>;
  });
};

export default function ChatbotScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your Plant Disease Assistant. Ask me about plant diseases, their symptoms, or care advice!",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const keyboard = useKeyboard();

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, keyboard.keyboardShown]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: input,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userQuestion = input;
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch(`http://10.10.13.240:8008/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuestion }),
      });

      const data = await response.json();

      const botMessage: Message = {
        id: messages.length + 2,
        text:
          data.answer ||
          data.response ||
          "I don't know based on the provided documents.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: messages.length + 2,
          text: "Sorry, there was an error connecting to the chatbot.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };
    return (
    <View style={styles.container}>

      {/* Header */}
      <KeyboardAwareScrollView
    extraScrollHeight={20} // 👈 adjusts how much content moves up
    enableOnAndroid={true}
    keyboardOpeningTime={0}
    contentContainerStyle={{ flexGrow: 1 }}
  >
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Bot color="#fff" size={24} />
        </View>
        <View>
          <Text style={styles.headerTitle}>Plant Disease Assistant</Text>
          <Text style={styles.headerSubtitle}>
            Helping you keep your plants healthy
          </Text>
        </View>
      </View>
      </KeyboardAwareScrollView>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 50 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.messagesContainer, { paddingBottom: 100 }]}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageRow,
                message.sender === "user" && styles.userRow,
              ]}
            >
              <View
                style={[
                  styles.avatar,
                  message.sender === "user"
                    ? styles.userAvatar
                    : styles.botAvatar,
                ]}
              >
                {message.sender === "user" ? (
                  <User color="#fff" size={18} />
                ) : (
                  <Bot color="#555" size={18} />
                )}
              </View>

              <View
                style={[
                  styles.messageBubble,
                  message.sender === "user"
                    ? styles.userBubble
                    : styles.botBubble,
                ]}
              >
                {message.sender === "bot" ? (
                  formatMessage(message.text).map((element, idx) => {
                    if (element.type === "paragraph") {
                      return (
                        <Text key={idx} style={styles.messageText}>
                          {renderBoldText(element.text)}
                        </Text>
                      );
                    } else if (element.type === "numbered") {
                      return (
                        <View key={idx} style={{ marginLeft: 8 }}>
                          {element.items.map((item: any, i: number) => (
                            <Text key={i} style={styles.messageText}>
                              <Text style={{ fontWeight: "bold" }}>
                                {item.number}. {item.bold}:
                              </Text>{" "}
                              {item.rest}
                            </Text>
                          ))}
                        </View>
                      );
                    } else if (element.type === "bullet") {
                      return (
                        <View key={idx} style={{ marginLeft: 8 }}>
                          {element.items.map((item: any, i: number) => (
                            <Text key={i} style={styles.messageText}>
                              {"• "}
                              <Text style={{ fontWeight: "bold" }}>
                                {item.bold}:
                              </Text>{" "}
                              {item.rest}
                            </Text>
                          ))}
                        </View>
                      );
                    }
                    return null;
                  })
                ) : (
                  <Text style={[styles.messageText, { color: "#fff" }]}>
                    {message.text}
                  </Text>
                )}

                <Text style={styles.timestamp}>
                  {message.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
            </View>
          ))}

          {isTyping && (
            <View style={styles.messageRow}>
              <View style={[styles.avatar, styles.botAvatar]}>
                <Bot color="#555" size={18} />
              </View>
              <View style={[styles.messageBubble, styles.botBubble]}>
                <ActivityIndicator size="small" color="#666" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input bar — dynamically stays above keyboard */}
        <View
          style={[
            styles.inputBar,
            {
              marginBottom:
                Platform.OS === "ios"
                  ? keyboard.keyboardHeight
                  : keyboard.keyboardShown
                  ? keyboard.keyboardHeight
                  : 0,
            },
          ]}
        >
          <TextInput
            style={styles.input}
            placeholder="Type your message..."
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!input.trim()}
            style={[
              styles.sendButton,
              !input.trim() && { backgroundColor: "#ccc" },
            ]}
          >
            <Send color="#fff" size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0fdf4" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 3,
  },
  headerIcon: {
    width: 40,
    height: 40,
    backgroundColor: "#16a34a",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
  headerSubtitle: { fontSize: 13, color: "#6b7280" },
  messagesContainer: { padding: 16, gap: 12 },
  messageRow: { flexDirection: "row", alignItems: "flex-end", marginVertical: 4 },
  userRow: { flexDirection: "row-reverse" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatar: { backgroundColor: "#16a34a" },
  botAvatar: { backgroundColor: "#d1d5db" },
  messageBubble: {
    maxWidth: "75%",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 8,
  },
  userBubble: { backgroundColor: "#16a34a", borderTopRightRadius: 4 },
  botBubble: { backgroundColor: "#fff", borderTopLeftRadius: 4, elevation: 2 },
  messageText: { fontSize: 14, color: "#1f2937", marginBottom: 4 },
  timestamp: {
    fontSize: 10,
    color: "#9ca3af",
    marginTop: 2,
    textAlign: "right",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
  },
  sendButton: {
    backgroundColor: "#16a34a",
    borderRadius: 20,
    padding: 10,
    marginLeft: 8,
  },
});
