import Link from "next/link";
import BottomNav from "../../components/BottomNav";

const chats = [
  {
    id: "1",
    name: "Legalmate",
    last: "AI assitance for INDIAN judicial system",
  },
];

export default function MessagePage() {
  return (
    <div style={{ paddingBottom: 70 }}>
      <h2 style={{ padding: 20 }}>Messages</h2>

      {chats.map((chat) => (
        <Link key={chat.id} href={`/message/${chat.id}`} style={tile}>
          <strong>{chat.name}</strong>
          <p>{chat.last}</p>
        </Link>
      ))}

      <BottomNav />
    </div>
  );
}

const tile = {
  display: "block",
  padding: 15,
  borderBottom: "1px solid #eee",
  textDecoration: "none",
  color: "#000",
};
