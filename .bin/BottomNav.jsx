"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const path = usePathname();

  const itemStyle = (active) => ({
    flex: 1,
    textAlign: "center",
    padding: "10px 0",
    color: active ? "#16a34a" : "#666",
    textDecoration: "none",
    fontWeight: active ? "600" : "400",
  });

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        width: "100%",
        display: "flex",
        borderTop: "1px solid #ddd",
        background: "#fff",
      }}
    >
      <Link href="/phone" style={itemStyle(path === "/phone")}>
        📞
        <br />
        Phone
      </Link>

      <Link href="/message" style={itemStyle(path === "/message")}>
        💬
        <br />
        Message
      </Link>
    </div>
  );
}
