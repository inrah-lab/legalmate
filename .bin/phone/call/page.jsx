"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function CallPage() {
  const params = useSearchParams();
  const router = useRouter();
  const number = params.get("number") || "";

  const [status, setStatus] = useState("Idle");
  const [dtmf, setDtmf] = useState("");

  const audioRef = useRef(null);
  const timeoutRef = useRef(null);
  const isCallActiveRef = useRef(true);

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

  /* ======================
     CLEANUP
     ====================== */
  useEffect(() => {
    return () => {
      stopAudio();
      clearTimeout(timeoutRef.current);
    };
  }, []);

  /* ======================
     AUDIO CONTROL
     ====================== */
  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }

  function playDummyAudio() {
    stopAudio();

    // Public short MP3 (safe dummy voice)
    const audio = new Audio(
      "/Users/faisal/projects/Inrah/legalmate/frontend/web/src/assets/response.mp3"
    );

    audioRef.current = audio;
    audio.play();

    audio.onended = () => {
      if (!isCallActiveRef.current) return;
      setStatus("Idle");
    };
  }

  /* ======================
     CALL FLOW (DUMMY)
     ====================== */
  function startListening() {
    stopAudio();
    clearTimeout(timeoutRef.current);
    setStatus("Listening…");
  }

  function processAndRespond() {
    stopAudio();
    clearTimeout(timeoutRef.current);

    setStatus("Processing…");

    timeoutRef.current = setTimeout(() => {
      if (!isCallActiveRef.current) return;
      setStatus("Speaking…");
      playDummyAudio();
    }, 1000);
  }

  /* ======================
     DTMF HANDLER
     ====================== */
  function onKeyPress(key) {
    stopAudio();
    clearTimeout(timeoutRef.current);

    setDtmf((d) => d + key);

    if (key === "2") startListening();
    if (key === "3") processAndRespond();
  }

  function endCall() {
    isCallActiveRef.current = false;
    stopAudio();
    clearTimeout(timeoutRef.current);
    router.push("/phone");
  }

  /* ======================
     UI
     ====================== */
  return (
    <div style={container}>
      <h2>{number}</h2>
      <p style={{ color: "#666", fontSize: 18 }}>{status}</p>

      <div style={dtmfBox}>{dtmf}</div>

      <div style={keypad}>
        {keys.map((k) => (
          <button key={k} onClick={() => onKeyPress(k)} style={key}>
            {k}
          </button>
        ))}
      </div>

      <button onClick={endCall} style={endBtn}>
        ⛔ End
      </button>
    </div>
  );
}

/* ======================
   STYLES
   ====================== */

const container = {
  height: "100vh",
  textAlign: "center",
  paddingTop: 40,
};

const keypad = {
  display: "grid",
  gridTemplateColumns: "repeat(3,1fr)",
  gap: 15,
  padding: 20,
};

const key = {
  height: 70,
  borderRadius: "50%",
  fontSize: 22,
};

const dtmfBox = {
  minHeight: 30,
  marginBottom: 10,
  fontSize: 18,
};

const endBtn = {
  background: "#dc2626",
  color: "#fff",
  padding: "15px 40px",
  borderRadius: 30,
  border: "none",
  fontSize: 18,
};

// "use client";

// import { useSearchParams, useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";

// export default function CallPage() {
//   const params = useSearchParams();
//   const router = useRouter();
//   const number = params.get("number") || "";

//   const [status, setStatus] = useState("Idle");
//   const [dtmf, setDtmf] = useState("");

//   const mediaRecorderRef = useRef(null);
//   const audioChunksRef = useRef([]);
//   const audioRef = useRef(null);

//   const isRecordingRef = useRef(false);
//   const isCallActiveRef = useRef(true);
//   const supportsMicRef = useRef(true);

//   const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

//   /* ======================
//      CLEANUP
//      ====================== */
//   useEffect(() => {
//     return () => {
//       stopAudio();
//       stopMedia();
//     };
//   }, []);

//   /* ======================
//      AUDIO HELPERS
//      ====================== */
//   function stopAudio() {
//     if (audioRef.current) {
//       audioRef.current.pause();
//       audioRef.current.currentTime = 0;
//       audioRef.current.src = "";
//       audioRef.current = null;
//     }
//   }

//   function stopMedia() {
//     if (mediaRecorderRef.current?.stream) {
//       mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
//     }
//   }

//   /* ======================
//      RECORDING
//      ====================== */

//   async function startRecording() {
//     stopAudio();

//     if (!supportsMicRef.current) {
//       console.warn("📵 Mic not supported — sending dummy audio");
//       sendDummyAudio();
//       return;
//     }

//     if (isRecordingRef.current) return;

//     setStatus("Listening…");
//     audioChunksRef.current = [];

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       const recorder = new MediaRecorder(stream);

//       mediaRecorderRef.current = recorder;
//       isRecordingRef.current = true;

//       recorder.ondataavailable = (e) => {
//         if (e.data.size > 0) audioChunksRef.current.push(e.data);
//       };

//       recorder.onstop = sendAudioToServer;

//       recorder.start();
//     } catch (err) {
//       console.error("❌ Mic blocked:", err);
//       supportsMicRef.current = false;
//       sendDummyAudio();
//     }
//   }

//   function stopRecording() {
//     if (!isRecordingRef.current) return;

//     setStatus("Processing…");
//     isRecordingRef.current = false;
//     mediaRecorderRef.current.stop();
//   }

//   /* ======================
//      BACKEND CALLS
//      ====================== */

//   async function sendAudioToServer() {
//     const audioBlob = new Blob(audioChunksRef.current, {
//       type: "audio/webm",
//     });

//     const formData = new FormData();
//     formData.append("audio", audioBlob, "call.webm");

//     const res = await fetch("http://10.8.95:3000/api/call/process", {
//       method: "POST",
//       body: formData,
//     });

//     playResponse(await res.arrayBuffer());
//   }

//   async function sendDummyAudio() {
//     setStatus("Processing…");

//     const formData = new FormData();
//     formData.append("dummy", "1");

//     const res = await fetch("http://10.8.95:3000/api/call/process", {
//       method: "POST",
//       body: formData,
//     });

//     playResponse(await res.arrayBuffer());
//   }

//   function playResponse(buffer) {
//     if (!isCallActiveRef.current) return;

//     stopAudio();
//     setStatus("Speaking…");

//     const audio = new Audio(
//       URL.createObjectURL(new Blob([buffer], { type: "audio/mpeg" }))
//     );

//     audioRef.current = audio;
//     audio.play();

//     audio.onended = () => {
//       audioRef.current = null;
//       setStatus("Idle");
//     };
//   }

//   /* ======================
//      DTMF
//      ====================== */

//   function onKeyPress(key) {
//     stopAudio();
//     setDtmf((d) => d + key);

//     if (key === "2") startRecording();
//     if (key === "3") stopRecording();
//   }

//   function endCall() {
//     isCallActiveRef.current = false;
//     stopAudio();
//     stopMedia();
//     router.push("/phone");
//   }

//   /* ======================
//      UI
//      ====================== */

//   return (
//     <div style={container}>
//       <h2>{number}</h2>
//       <p>{status}</p>

//       <div style={dtmfBox}>{dtmf}</div>

//       <div style={keypad}>
//         {keys.map((k) => (
//           <button key={k} onClick={() => onKeyPress(k)} style={key}>
//             {k}
//           </button>
//         ))}
//       </div>

//       <button onClick={endCall} style={endBtn}>
//         ⛔ End
//       </button>
//     </div>
//   );
// }

// /* ======================
//    STYLES
//    ====================== */

// const container = { height: "100vh", textAlign: "center", paddingTop: 40 };
// const keypad = {
//   display: "grid",
//   gridTemplateColumns: "repeat(3,1fr)",
//   gap: 15,
// };
// const key = { height: 70, borderRadius: "50%", fontSize: 22 };
// const dtmfBox = { minHeight: 30, marginBottom: 10 };
// const endBtn = {
//   background: "#dc2626",
//   color: "#fff",
//   padding: "15px 40px",
//   borderRadius: 30,
//   border: "none",
// };

// // "use client";

// // import { useSearchParams, useRouter } from "next/navigation";
// // import { useEffect, useRef, useState } from "react";

// // export default function CallPage() {
// //   const params = useSearchParams();
// //   const router = useRouter();
// //   const number = params.get("number") || "";

// //   const [status, setStatus] = useState("Idle");
// //   const [dtmf, setDtmf] = useState("");

// //   const mediaRecorderRef = useRef(null);
// //   const audioChunksRef = useRef([]);
// //   const audioRef = useRef(null);

// //   const isRecordingRef = useRef(false);
// //   const isCallActiveRef = useRef(true);

// //   const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

// //   /* ======================
// //      CLEANUP
// //      ====================== */

// //   useEffect(() => {
// //     return () => {
// //       stopAudio();
// //       stopMedia();
// //     };
// //   }, []);

// //   /* ======================
// //      AUDIO CONTROL
// //      ====================== */

// //   function stopAudio() {
// //     if (audioRef.current) {
// //       audioRef.current.pause();
// //       audioRef.current.currentTime = 0;
// //       audioRef.current.src = "";
// //       audioRef.current = null;
// //     }
// //   }

// //   function stopMedia() {
// //     if (mediaRecorderRef.current?.stream) {
// //       mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
// //     }
// //   }

// //   /* ======================
// //      RECORDING
// //      ====================== */

// //   async function startRecording() {
// //     if (isRecordingRef.current) return;

// //     stopAudio();

// //     setStatus("Listening…");
// //     audioChunksRef.current = [];

// //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
// //     const recorder = new MediaRecorder(stream);

// //     mediaRecorderRef.current = recorder;
// //     isRecordingRef.current = true;

// //     recorder.ondataavailable = (e) => {
// //       if (e.data.size > 0) audioChunksRef.current.push(e.data);
// //     };

// //     recorder.onstop = sendAudioToServer;

// //     recorder.start();
// //   }

// //   function stopRecording() {
// //     if (!isRecordingRef.current) return;

// //     setStatus("Processing…");
// //     isRecordingRef.current = false;
// //     mediaRecorderRef.current.stop();
// //   }

// //   /* ======================
// //      BACKEND
// //      ====================== */

// //   async function sendAudioToServer() {
// //     const audioBlob = new Blob(audioChunksRef.current, {
// //       type: "audio/webm",
// //     });

// //     const formData = new FormData();
// //     formData.append("audio", audioBlob, "call.webm");

// //     const response = await fetch("http://localhost:3000/api/call/process", {
// //       method: "POST",
// //       body: formData,
// //     });

// //     const audioBuffer = await response.arrayBuffer();
// //     playResponse(audioBuffer);
// //   }

// //   function playResponse(buffer) {
// //     if (!isCallActiveRef.current) return;

// //     stopAudio();

// //     setStatus("Speaking…");

// //     const blob = new Blob([buffer], { type: "audio/mpeg" });
// //     const audio = new Audio(URL.createObjectURL(blob));

// //     audioRef.current = audio;

// //     audio.play();

// //     audio.onended = () => {
// //       audioRef.current = null;
// //       setStatus("Idle");
// //     };
// //   }

// //   /* ======================
// //      DTMF HANDLER
// //      ====================== */

// //   function onKeyPress(key) {
// //     stopAudio();

// //     setDtmf((d) => d + key);

// //     if (key === "2") startRecording();
// //     if (key === "3") stopRecording();
// //   }

// //   function endCall() {
// //     isCallActiveRef.current = false;

// //     stopAudio();
// //     stopMedia();

// //     router.push("/phone");
// //   }

// //   /* ======================
// //      UI
// //      ====================== */

// //   return (
// //     <div style={container}>
// //       <h2>{number}</h2>
// //       <p style={{ color: "#666" }}>{status}</p>

// //       <div style={dtmfBox}>{dtmf}</div>

// //       <div style={keypad}>
// //         {keys.map((k) => (
// //           <button key={k} onClick={() => onKeyPress(k)} style={key}>
// //             {k}
// //           </button>
// //         ))}
// //       </div>

// //       <button onClick={endCall} style={endBtn}>
// //         ⛔ End
// //       </button>
// //     </div>
// //   );
// // }

// // /* ======================
// //    STYLES
// //    ====================== */

// // const container = {
// //   height: "100vh",
// //   textAlign: "center",
// //   paddingTop: 40,
// // };

// // const keypad = {
// //   display: "grid",
// //   gridTemplateColumns: "repeat(3,1fr)",
// //   gap: 15,
// //   padding: 20,
// // };

// // const key = {
// //   height: 70,
// //   borderRadius: "50%",
// //   fontSize: 22,
// // };

// // const dtmfBox = {
// //   minHeight: 30,
// //   marginBottom: 10,
// //   fontSize: 18,
// // };

// // const endBtn = {
// //   background: "#dc2626",
// //   color: "#fff",
// //   padding: "15px 40px",
// //   borderRadius: 30,
// //   border: "none",
// //   fontSize: 18,
// // };
