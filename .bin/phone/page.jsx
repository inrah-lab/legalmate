"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "../../components/BottomNav";

export default function PhonePage() {
  const [number, setNumber] = useState("");
  const router = useRouter();

  const TOLL_FREE_NUMBERS = ["1", "0", "001", "002"];

  const handleCall = () => {
    if (!TOLL_FREE_NUMBERS.includes(number)) {
      alert("This number is not reachable");
      return;
    }
    router.push(`/phone/call?number=${number}`);
  };

  const handleBackspace = () => {
    setNumber((n) => n.slice(0, -1));
  };

  const handleClear = () => {
    setNumber("");
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

  return (
    <div style={{ paddingBottom: "70px" }}>
      <div
        style={{
          height: 100,
          fontSize: 28,
          textAlign: "center",
          padding: 20,
          wordBreak: "break-all",
        }}
      >
        {number || "Enter number"}
      </div>

      {/* Dial Pad */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 15,
          padding: 20,
        }}
      >
        {keys.map((k) => (
          <div
            key={k}
            style={{
              display: "flex",
              justifyContent: "center",
              alignContent: "center",
            }}
          >
            <button onClick={() => setNumber((n) => n + k)} style={keyStyle}>
              {k}
            </button>
          </div>
        ))}
      </div>

      {/* Call Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 30,
            maxWidth: 400,
          }}
        >
          <button onClick={handleClear} style={controlBtn}>
            ✖
          </button>

          <button onClick={handleCall} style={callBtn}>
            📞
          </button>

          <button onClick={handleBackspace} style={controlBtn}>
            ⌫
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

const keyStyle = {
  height: 70,
  borderRadius: "50%",
  aspectRatio: 1 / 1,
  fontSize: 22,
  border: "1px solid #ddd",
};

const callBtn = {
  background: "#16a34a",
  color: "#fff",
  width: 80,
  height: 80,
  borderRadius: "50%",
  fontSize: 24,
  border: "none",
};

const controlBtn = {
  background: "#e5e7eb",
  color: "#111",
  width: 60,
  height: 60,
  borderRadius: "50%",
  fontSize: 22,
  border: "none",
};
