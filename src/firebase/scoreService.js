import { collection, addDoc, query, orderBy, limit, onSnapshot, getDocs } from "firebase/firestore";
import { db } from "./firebaseConfig";

// 🏅 Lưu điểm sau khi thắng
export async function saveScore(playerName, mode) {
  try {
    await addDoc(collection(db, "scores"), {
      name: playerName,
      mode,
      score: 1,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("Error saving score:", err);
  }
}

// 🧭 Lấy top điểm (fetch một lần)
export async function getTopScores() {
  const q = query(collection(db, "scores"), orderBy("createdAt", "desc"), limit(10));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// ⚡ Lắng nghe realtime thay đổi top 10 người chơi
export function listenTopScores(callback) {
  const q = query(collection(db, "scores"), orderBy("createdAt", "desc"), limit(10));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
}
