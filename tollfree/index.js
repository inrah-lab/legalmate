const express = require("express");
const twilio = require("twilio");
const fetch = require("node-fetch"); // or axios
const { geminiToken } = require("./constanst");

const app = express();
const VoiceResponse = twilio.twiml.VoiceResponse;

app.use(express.urlencoded({ extended: false }));

// Step 1: Greet and ask the question
app.post("/voice", (req, res) => {
  const twiml = new VoiceResponse();

  const gather = twiml.gather({
    input: "speech",
    action: "/legal-ai",
    timeout: 5,
  });

  gather.say(
    "Hello, this is your Legal AI Assistant. Please ask your legal question after the beep, and I’ll answer it shortly."
  );

  res.type("text/xml");
  res.send(twiml.toString());
});

// Step 2: Receive user speech and send to AI
app.post("/legal-ai", async (req, res) => {
  const userSpeech = req.body.SpeechResult || "No speech detected.";
  console.log("User asked:", userSpeech);

  // --- Send to AI Model (OpenAI example) ---
  let aiReply = "I'm sorry, I could not understand your question.";

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${geminiToken}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful Indian legal assistant. Explain legal topics clearly in simple terms, but do not give personal legal advice.",
          },
          { role: "user", content: userSpeech },
        ],
      }),
    });

    const data = await response.json();
    aiReply = data.choices[0].message.content || aiReply;
  } catch (err) {
    console.error("AI Error:", err);
  }

  // --- Reply to caller ---
  const twiml = new VoiceResponse();
  twiml.say({ voice: "Polly.Joanna" }, aiReply);

  // Optionally loop back for another question
  twiml.redirect("/voice");

  res.type("text/xml");
  res.send(twiml.toString());
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Legal AI Server running on port ${PORT}`)
);
