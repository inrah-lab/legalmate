const express = require("express");
const multer = require("multer");
const fs = require("fs");
const axios = require("axios");
const gtts = require("google-tts-api");
const { speechToText } = require("../utils/vosk");
const { askAIUtil } = require("../utils/askAIUtil");

const router = express.Router();

/* ================================
   MULTER CONFIG
================================ */
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 },
});

/* ================================
   ROUTE
================================ */
router.post("/process", upload.single("audio"), async (req, res) => {
  let uploadedPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "Audio file missing" });
    }

    uploadedPath = req.file.path;
    console.log("🎧 Audio received:", uploadedPath);

    /* ================================
       1️⃣ STT (DUMMY)
    ================================ */
    // const userText = await fakeSpeechToText();
    const userText = await speechToText(req.file.path);

    console.log("📝 Transcribed:", userText);

    /* ================================
       2️⃣ AI RESPONSE
    ================================ */

    const aiText = await askAI(userText);
    // const aiText = userText
    //   ? await askAI(userText)
    //   : "Some Issue with the server";
    console.log("🤖 AI:", aiText);

    /* ================================
       3️⃣ TEXT → SPEECH
    ================================ */

    const mp3Buffer = aiText.response
      ? await textToSpeech(aiText.response)
      : await textToSpeech("Some Issue with the server");
    // : "Some Issue with the server";

    /* ================================
       4️⃣ SEND JSON (TEXT + AUDIO)
    ================================ */
    res.json({
      success: true,
      text: aiText.response ? aiText.response : "Some Issue with the server",
      query: aiText.query ? aiText.query : "",
      error: !aiText.response ? aiText : "",
      audio: mp3Buffer.toString("base64"),
    });
  } catch (err) {
    console.error("❌ Audio error:", err);
    res.status(500).json({ error: "Audio processing failed" });
  } finally {
    if (uploadedPath) {
      fs.unlink(uploadedPath, () => {});
    }
  }
});

/* ================================
   FUNCTIONS
================================ */

async function fakeSpeechToText() {
  return "What is the legal notice period in India?";
}

const resArr = [
  "As per Indian law, wearing a helmet is mandatory for both rider and pillion on two-wheelers under the Motor Vehicles Act.",

  "In India, riding a two-wheeler without a helmet is a punishable offence and can attract fines and license penalties.",

  "According to the Motor Vehicles (Amendment) Act, 2019, not wearing a helmet can result in a fine of up to ₹1000 and disqualification of license for three months.",

  "Indian traffic rules mandate the use of ISI-certified helmets while riding two-wheelers to ensure safety.",

  "Traffic police in India strictly enforce helmet laws to reduce head injuries and fatalities on roads.",

  "Even for short distances, Indian law requires riders to wear a helmet while using a motorcycle or scooter.",

  "Wearing a helmet is compulsory in most Indian states, including for pillion riders, unless specifically exempted.",

  "Under Indian law, failure to wear a helmet may also impact insurance claims in case of an accident.",

  "Helmets are mandatory on public roads in India, irrespective of city or rural areas.",

  "The helmet rule in India is part of national road safety regulations aimed at protecting two-wheeler users.",
];

async function askAI(text) {
  // const index = Math.floor(Math.random() * resArr.length);

  // return resArr[index];

  return askAIUtil(text);
}
function splitText(text, maxLen = 180) {
  const chunks = [];
  let current = "";
  if (text && text.length != 0) {
    for (const word of text.split(" ")) {
      if ((current + word).length > maxLen) {
        chunks.push(current.trim());
        current = word + " ";
      } else {
        current += word + " ";
      }
    }

    if (current.trim()) chunks.push(current.trim());
    return chunks;
  } else {
    return "Sorry, something went wrong. Please try again.”";
  }
}

async function textToSpeech(text) {
  const chunks = splitText(text);
  const audioBuffers = [];

  for (const chunk of chunks) {
    const url = gtts.getAudioUrl(chunk, {
      lang: "en",
      slow: false,
      host: "https://translate.google.com",
    });

    const response = await axios.get(url, {
      responseType: "arraybuffer",
    });

    audioBuffers.push(Buffer.from(response.data));
  }

  // 🔥 Merge all mp3 buffers into one
  return Buffer.concat(audioBuffers);
}
// async function textToSpeech(text) {
//   const url = gtts.getAudioUrl(text, {
//     lang: "en",
//     slow: false,
//     host: "https://translate.google.com",
//   });

//   const response = await axios.get(url, {
//     responseType: "arraybuffer",
//   });

//   return Buffer.from(response.data);
// }

module.exports = router;

// const express = require("express");
// const multer = require("multer");
// const fs = require("fs");
// const axios = require("axios");
// const gtts = require("google-tts-api");

// const router = express.Router();

// /* ================================
//    MULTER CONFIG
// ================================ */
// const upload = multer({
//   dest: "uploads/",
//   limits: { fileSize: 10 * 1024 * 1024 },
// });

// /* ================================
//    ROUTE
// ================================ */
// router.post("/process", upload.single("audio"), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: "Audio file missing" });
//     }

//     const audioPath = req.file.path;
//     console.log("🎧 Audio received:", audioPath);

//     /* ================================
//        1️⃣ AUDIO → TEXT (STT)
//     ================================ */
//     const transcribedText = await speechToText(audioPath);
//     console.log("📝 Transcribed:", transcribedText);

//     /* ================================
//        2️⃣ AI LOGIC (DUMMY)
//     ================================ */
//     const aiResponseText = await askAI(transcribedText);
//     console.log("🤖 AI Response:", aiResponseText);

//     /* ================================
//        3️⃣ TEXT → AUDIO (TTS)
//     ================================ */
//     const audioBuffer = await textToSpeech(aiResponseText);

//     /* ================================
//        4️⃣ SEND AUDIO BACK
//     ================================ */
//     res.set({
//       "Content-Type": "audio/mpeg",
//       "Content-Length": audioBuffer.length,
//       "Accept-Ranges": "bytes",
//     });

//     res.send(audioBuffer);

//     // cleanup uploaded audio
//     fs.unlink(audioPath, () => {});
//   } catch (error) {
//     console.error("❌ Audio processing failed:", error);
//     res.status(500).json({ error: "Audio processing failed" });
//   }
// });

// /* ================================
//    FUNCTIONS
// ================================ */

// /**
//  * AUDIO → TEXT
//  * (Dummy for now, real STT later)
//  */
// async function speechToText(audioPath) {
//   // 🔴 Later plug:
//   // - Whisper
//   // - Vosk
//   // - Google Speech API

//   console.log("🧠 STT processing:", audioPath);

//   // Dummy transcription
//   return "What is the legal notice period in India?";
// }

// /**
//  * AI RESPONSE
//  */
// async function askAI(text) {
//   // Later reuse your vector + localAI logic here
//   return (
//     "Yes, wearing a helmet is mandatory in India for two-wheeler riders." +
//     "Under the Motor Vehicles Act, 1988 (Section 129) Both the rider and the pillion rider on a two-wheeler must wear a protective headgear (helmet).The helmet must meet BIS standards (ISI mark)."
//   );
// }

// /**
//  * TEXT → AUDIO (REAL MP3)
//  */
// async function textToSpeech(text) {
//   const ttsUrl = gtts.getAudioUrl(text, {
//     lang: "en",
//     slow: false,
//     host: "https://translate.google.com",
//   });

//   const response = await axios.get(ttsUrl, {
//     responseType: "arraybuffer",
//   });

//   return Buffer.from(response.data);
// }

// module.exports = router;

// -------------------------
// const express = require("express");
// const multer = require("multer");
// const fs = require("fs");
// const path = require("path");
// const axios = require("axios");
// const gtts = require("google-tts-api");

// const router = express.Router();

// /* ================================
//    MULTER
// ================================ */
// const upload = multer({
//   dest: "uploads/",
//   limits: { fileSize: 10 * 1024 * 1024 },
// });

// /* ================================
//    ROUTE
// ================================ */
// router.post("/process", upload.single("audio"), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: "Audio file missing" });
//     }

//     console.log("🎧 Audio received:", req.file.path);

//     /* ================================
//        1️⃣ STT (DUMMY)
//     ================================ */
//     const transcribedText = await fakeSpeechToText();
//     console.log("📝 Transcribed:", transcribedText);

//     /* ================================
//        2️⃣ AI RESPONSE (DUMMY)
//     ================================ */
//     const aiResponseText = await askAI(transcribedText);
//     console.log("🤖 AI:", aiResponseText);

//     /* ================================
//        3️⃣ TEXT → SPEECH (REAL MP3)
//     ================================ */
//     const mp3Buffer = await textToSpeech(aiResponseText);

//     /* ================================
//        4️⃣ SEND AUDIO
//     ================================ */
//     res.set({
//       "Content-Type": "audio/mpeg",
//       "Content-Length": mp3Buffer.length,
//       "Accept-Ranges": "bytes",
//     });

//     res.send(mp3Buffer);

//     // Cleanup
//     fs.unlink(req.file.path, () => {});
//   } catch (err) {
//     console.error("❌ Audio error:", err);
//     res.status(500).json({ error: "Audio processing failed" });
//   }
// });

// /* ================================
//    FUNCTIONS
// ================================ */

// async function fakeSpeechToText() {
//   return "What is the legal notice period in India?";
// }

// async function askAI(text) {
//   return `The legal notice period in India usually ranges from thirty to ninety days depending on employment contract terms.`;
// }

// async function textToSpeech(text) {
//   const url = gtts.getAudioUrl(text, {
//     lang: "en",
//     slow: false,
//     host: "https://translate.google.com",
//   });

//   const response = await axios.get(url, {
//     responseType: "arraybuffer",
//   });

//   return Buffer.from(response.data);
// }

// module.exports = router;
