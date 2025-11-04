import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

export async function createRoom(userName) {
  const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
  const roomRef = doc(db, "rooms", roomId);
  await setDoc(roomRef, {
    board: Array(9).fill(null),
    current: "X",
    players: { X: userName, O: null },
    status: "waiting",
    hostId: userName,
    createdAt: serverTimestamp(),
  });
  return roomId;
}

export async function joinRoom(roomId, userName) {
  const roomRef = doc(db, "rooms", roomId);
  const snap = await getDoc(roomRef);
  
  if (!snap.exists()) {
    return { success: false, error: "Phòng không tồn tại" };
  }

  const data = snap.data();
  
  if (data.status !== "waiting") {
    return { success: false, error: "Phòng đã đầy hoặc đang chơi" };
  }

  if (!data.players.O) {
    await updateDoc(roomRef, {
      "players.O": userName,
      status: "playing",
    });
    return { success: true, role: "O" };
  }
  
  return { success: false, error: "Phòng đã đầy" };
}

export async function updateMove(roomId, board, current, status) {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    board,
    current,
    status: status || "playing",
  });
}

export function listenRoom(roomId, callback) {
  const roomRef = doc(db, "rooms", roomId);
  return onSnapshot(roomRef, (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    } else {
      callback(null);
    }
  });
}

export async function getAvailableRooms() {
  const roomsRef = collection(db, "rooms");
  const q = query(roomsRef, where("status", "==", "waiting"));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

export function listenAvailableRooms(callback) {
  const roomsRef = collection(db, "rooms");
  const q = query(roomsRef, where("status", "==", "waiting"));
  
  return onSnapshot(q, (snapshot) => {
    const rooms = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(rooms);
  });
}

export async function leaveRoom(roomId) {
  const roomRef = doc(db, "rooms", roomId);
  const snap = await getDoc(roomRef);
  
  if (snap.exists()) {
    await deleteDoc(roomRef);
  }
}

export async function resetRoom(roomId) {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    board: Array(9).fill(null),
    current: "X",
    status: "playing",
  });
}

