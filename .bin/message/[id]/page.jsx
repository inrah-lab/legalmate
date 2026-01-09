export default function MessageDetail() {
  const messages = [
    {
      time: "10:15 AM",
      text: "Hello, this is customer support.",
    },
    {
      time: "10:16 AM",
      text: `The legal notice period in India usually ranges from thirty to ninety days depending on employment contract terms.`,
    },
  ];

  return (
    <div style={container}>
      <div style={header}>
        <strong>Support</strong>
      </div>

      <div style={messagesBox}>
        {messages.map((msg, i) => (
          <div key={i} style={messageBubble}>
            <p style={{ margin: 0 }}>{msg.text}</p>
            <span style={time}>{msg.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* styles */

const container = {
  height: "100vh",
  background: "#f8fafc",
  display: "flex",
  flexDirection: "column",
};

const header = {
  padding: "15px",
  borderBottom: "1px solid #e5e7eb",
  background: "#fff",
};

const messagesBox = {
  flex: 1,
  padding: "15px",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const messageBubble = {
  maxWidth: "75%",
  background: "#e5e7eb",
  padding: "10px 14px",
  borderRadius: "12px",
  alignSelf: "flex-start",
};

const time = {
  fontSize: "11px",
  color: "#6b7280",
  marginTop: "4px",
  display: "block",
};

// "use client";
// import { useState } from "react";

// export default function ChatDetail() {
//   const [messages, setMessages] = useState([
//     { from: "them", text: "Hello 👋" },
//     { from: "me", text: "Hi!" },
//   ]);
//   const [input, setInput] = useState("");

//   return (
//     <div style={chatContainer}>
//       <div style={messagesBox}>
//         {messages.map((m, i) => (
//           <div
//             key={i}
//             style={{
//               alignSelf: m.from === "me" ? "flex-end" : "flex-start",
//               background: m.from === "me" ? "#dcfce7" : "#f1f5f9",
//               padding: 10,
//               borderRadius: 10,
//               marginBottom: 5,
//             }}
//           >
//             {m.text}
//           </div>
//         ))}
//       </div>

//       <div style={inputBox}>
//         <input
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           placeholder="Type a message"
//           style={inputStyle}
//         />
//         <button
//           onClick={() => {
//             setMessages([...messages, { from: "me", text: input }]);
//             setInput("");
//           }}
//         >
//           Send
//         </button>
//       </div>
//     </div>
//   );
// }

// const chatContainer = {
//   height: "100vh",
//   display: "flex",
//   flexDirection: "column",
// };

// const messagesBox = {
//   flex: 1,
//   padding: 10,
//   display: "flex",
//   flexDirection: "column",
// };

// const inputBox = {
//   display: "flex",
//   padding: 10,
//   borderTop: "1px solid #ddd",
// };

// const inputStyle = {
//   flex: 1,
//   marginRight: 10,
// };
