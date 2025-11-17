import React, { useState, useEffect } from "react";
import {
  AiOutlineLike,
  AiOutlineSend,
  AiFillLike,
  AiFillHome,
  AiOutlineForm,
  AiOutlineRead,
  AiFillVideoCamera,
  AiFillTool,
} from "react-icons/ai";

function App() {
  const [userInput, setUserInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const apiKey = process.env.REACT_APP_OPENAI_API_KEY;

  const getTimeAgo = (timestamp) => {
    const diff = Math.floor((Date.now() - timestamp) / 60000); // minutes
    return diff < 60 ? `${diff} min ago` : `${Math.floor(diff / 60)} h ago`;
  };

  // Debounced suggestions
  useEffect(() => {
    if (!userInput.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => fetchSuggestions(userInput), 500);
    return () => clearTimeout(timer);
  }, [userInput]);

  // Fetch suggestions from OpenAI
  const fetchSuggestions = async (text) => {
    if (!text.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "Generate 3 short political questions based on the user's input.",
            },
            {
              role: "user",
              content: `Suggest 3 political questions related to: "${text}". Return them as a simple list.`,
            },
          ],
        }),
      });

      const data = await response.json();
      const raw = data.choices?.[0]?.message?.content || "";
      const list = raw.split(/[\n,]+/).map((x) => x.trim()).filter((x) => x);
      setSuggestions(list);
    } catch (err) {
      setSuggestions(["(Error loading suggestions)"]);
    }
  };

  // AI response
  const sendToAI = async (text) => {
    if (!text.trim()) return;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are a helpful political Q&A assistant." },
            { role: "user", content: text },
          ],
        }),
      });

      const data = await response.json();
      const aiText = data.choices?.[0]?.message?.content;
      if (!aiText) return;

      const aiMessage = {
        id: Date.now() + 1,
        text: aiText,
        sender: "assistant",
        likes: 0,
        liked: false,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setError("API Error: " + err.message);
    }
  };

  // Handle submit
  const handleSubmit = () => {
    const trimmedInput = userInput.trim();
    if (!trimmedInput) return;

    const userMessage = {
      id: Date.now(),
      text: trimmedInput,
      sender: "user",
      likes: 0,
      liked: false,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setUserInput("");
    setShowSuggestions(false);
    setSuggestions([]);

    sendToAI(trimmedInput);
  };

  // Like toggle
  const toggleLike = (id) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id
          ? { ...msg, liked: !msg.liked, likes: msg.liked ? msg.likes - 1 : msg.likes + 1 }
          : msg
      )
    );
  };

  // Input change with 200-word limit
  const handleInputChange = (e) => {
    const value = e.target.value;
    const words = value.split(/\s+/).filter((w) => w !== "");
    if (words.length > 200) {
      setUserInput(words.slice(0, 200).join(" "));
    } else {
      setUserInput(value);
    }
    setShowSuggestions(value.trim() !== "");
  };

  const navItems = [
    { name: "Home", icon: <AiFillHome size={24} /> },
    { name: "Submit", icon: <AiOutlineForm size={24} /> },
    { name: "Feed", icon: <AiOutlineRead size={24} /> },
    { name: "Live", icon: <AiFillVideoCamera size={24} /> },
    { name: "Moderate", icon: <AiFillTool size={24} /> },
  ];

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "#ffffff",
      }}
    >
      <div
        style={{
          width: 375,
          height: 812,
          background: "#0a1f44",
          borderRadius: 40,
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "10px 20px",
            textAlign: "center",
            color: "white",
            background: "#05132a",
            borderBottom: "2px solid red",
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>Submit your Question</h2>
        </div>

        {/* Chat Section */}
        <div
          style={{
            flex: 1,
            padding: "10px 20px",
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
            gap: 10,
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                backgroundColor: msg.sender === "user" ? "#2a3c6f" : "#1f2b50",
                color: "white",
                padding: "10px 15px",
                borderRadius: 8,
                width: "90%",
                maxWidth: 350,
                display: "flex",
                flexDirection: "column",
                gap: 5,
                alignSelf: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ textAlign: "left", flex: 1, wordWrap: "break-word" }}>
                  {msg.text}
                </div>
                <div
                  onClick={() => toggleLike(msg.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  {msg.liked ? (
                    <AiFillLike color="#ffcc00" size={20} />
                  ) : (
                    <AiOutlineLike color="white" size={20} />
                  )}
                  <span style={{ fontSize: 12 }}>{msg.likes}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 5, fontSize: 12, opacity: 0.8 }}>
                <span>@user</span>
                <span>•</span>
                <span>{getTimeAgo(msg.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Input Section */}
        <div style={{ padding: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {/* Suggestions */}
          {showSuggestions && (
            <div
              style={{
                width: "95%",
                maxHeight: 150,
                minHeight: 50,
                overflowY: "auto",
                background: "#1b2b4b",
                borderRadius: 8,
                padding: 10,
                marginBottom: 5,
                border: "1px solid #3a4a6b",
                color: "white",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                fontSize: 14,
              }}
            >
              {suggestions.length === 0 ? (
                <span style={{ opacity: 0.6 }}>Generating suggestions...</span>
              ) : (
                suggestions.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "6px 8px",
                      background: "#2a3c6f",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      setUserInput(s);
                      setShowSuggestions(false);
                      setSuggestions([]);
                    }}
                  >
                    {s}
                  </div>
                ))
              )}
            </div>
          )}

          <div style={{ display: "flex", width: "95%", gap: 10 }}>
            <textarea
              placeholder="Type your political question..."
              value={userInput}
              onChange={handleInputChange}
              rows={3}
              style={{
                flex: 1.2,
                padding: 10,
                borderRadius: 8,
                border: "1px solid #ccc",
                resize: "none",
                fontSize: 16,
              }}
            />
            <button
              onClick={handleSubmit}
              style={{
                flex: 0.3,
                padding: "10px 16px",
                backgroundColor: "red",
                color: "white",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 18,
              }}
            >
              <AiOutlineSend size={20} />
            </button>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            padding: 10,
            background: "#142b5c",
          }}
        >
          {navItems.map((item) => (
            <div
              key={item.name}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "white",
                fontSize: 12,
                padding: 4,
                border: item.name === "Submit" ? "1px solid red" : "none",
                borderRadius: 6,
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
