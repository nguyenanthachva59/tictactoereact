import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "../styles/OnlineMode.module.css";
import {
  createRoom,
  joinRoom,
  leaveRoom,
  listenRoom,
  listenAvailableRooms,
} from "../firebase/roomService";

export default function OnlineMode({ user, onBack, onStart, isDark }) {
  const [mode, setMode] = useState("select"); // select, create, waiting
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [playerRole, setPlayerRole] = useState(null);
  const [roomData, setRoomData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const handleCreateRoom = async () => {
    if (!user) {
      setError("Vui lòng đăng nhập trước!");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const id = await createRoom(user.displayName);
      setRoomId(id);
      setPlayerRole("X");
      setMode("waiting");
      setRoomData({ board: Array(9).fill(null), current: "X", status: "waiting", players: { X: user.displayName, O: null } });
      setLoading(false);
    } catch (err) {
      console.error("Create room error:", err);
      setError("Không thể tạo phòng. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  // Listen for available rooms when in select mode
  useEffect(() => {
    if (mode === "select") {
      const unsubscribe = listenAvailableRooms((rooms) => {
        setAvailableRooms(rooms);
        setRefreshing(false);
      });

      return () => unsubscribe();
    }
  }, [mode]);

  // Listen for room changes when waiting
  useEffect(() => {
    if (mode === "waiting" && roomId) {
      const unsubscribe = listenRoom(roomId, (data) => {
        if (!data) {
          setError("Phòng đã bị đóng");
          setMode("select");
          setRoomId("");
          setRoomData(null);
          return;
        }

        setRoomData(data);
        setLoading(false);

        // If player 2 joined and both players are ready, start the game
        if (data.status === "playing" && data.players?.O && data.players?.X) {
          onStart(roomId, data, playerRole);
        }
      });

      return () => unsubscribe();
    }
  }, [mode, roomId, playerRole, onStart]);

  const handleJoinRoom = async (targetRoomId) => {
    if (!user) {
      setError("Vui lòng đăng nhập trước!");
      return;
    }

    if (!targetRoomId) {
      setError("Lỗi: Không tìm thấy phòng");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await joinRoom(targetRoomId, user.displayName);
      
      if (result.success) {
        setRoomId(targetRoomId);
        setPlayerRole(result.role);
        setMode("waiting");
        // Initial data - will be updated by listenRoom
        setRoomData({ board: Array(9).fill(null), current: "X", status: "playing", players: { O: user.displayName } });
      } else {
        setError(result.error || "Không thể tham gia phòng");
        setLoading(false);
      }
    } catch (err) {
      console.error("Join room error:", err);
      setError("Lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(roomId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleLeaveRoom = async () => {
    if (roomId) {
      await leaveRoom(roomId);
    }
    setMode("select");
    setRoomId("");
    setPlayerRole(null);
  };

  if (mode === "waiting") {
    const player2Joined = roomData?.players?.O;
    const isHost = playerRole === "X";
    
    return (
      <motion.div
        className={`${styles.container} ${isDark ? styles.dark : ""}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className={styles.waitingRoom}>
          <h3>
            {player2Joined 
              ? "🎮 Sẵn sàng chơi!" 
              : isHost 
                ? "⏳ Đang chờ đối thủ..." 
                : "⏳ Đang kết nối..."}
          </h3>
          
          <div className={styles.roomInfo}>
            {isHost && (
              <div className={styles.roomCodeSection}>
                <label>Mã phòng (chia sẻ với bạn bè):</label>
                <div className={styles.roomCodeBox}>
                  <span className={styles.roomCode}>{roomId}</span>
                  <button
                    onClick={handleCopyRoomId}
                    className={styles.copyBtn}
                    title="Copy mã phòng"
                  >
                    {copied ? "✓ Đã copy" : "📋 Copy"}
                  </button>
                </div>
              </div>
            )}
            
            <div className={styles.playersInfo}>
              <p>
                <strong>Bạn:</strong> {user?.displayName || "Người chơi"} ({playerRole})
              </p>
              {player2Joined ? (
                <>
                  <p className={styles.playerJoined}>
                    <strong>Đối thủ:</strong> {roomData.players[playerRole === "X" ? "O" : "X"]} ({playerRole === "X" ? "O" : "X"})
                  </p>
                  {!isHost && (
                    <p className={styles.playerJoined}>
                      ✓ Bạn đã tham gia phòng thành công!
                    </p>
                  )}
                </>
              ) : (
                <p className={styles.waitingText}>
                  {isHost 
                    ? "Đang chờ người chơi 2 tham gia..." 
                    : "Đang kết nối..."}
                </p>
              )}
            </div>
          </div>
          
          {player2Joined && (
            <div className={styles.readyNote}>
              ✨ Game sẽ bắt đầu ngay!
            </div>
          )}
          
          <button onClick={handleLeaveRoom} className={styles.leaveBtn}>
            🚪 Rời phòng
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`${styles.container} ${isDark ? styles.dark : ""}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <div className={styles.header}>
        <button onClick={onBack} className={styles.backBtn}>
          ← Quay lại
        </button>
        <h2>🌐 Chơi Online</h2>
      </div>

      {mode === "select" && (
        <div className={styles.selectPanel}>
          <div className={styles.roomListHeader}>
            <h3>📋 Danh sách phòng ({availableRooms.length})</h3>
            <button
              onClick={() => setRefreshing(true)}
              className={styles.refreshBtn}
              disabled={refreshing}
              title="Làm mới"
            >
              {refreshing ? "⏳" : "🔄"}
            </button>
          </div>

          {availableRooms.length === 0 ? (
            <div className={styles.emptyRooms}>
              <p>📭 Chưa có phòng nào đang chờ</p>
              <p className={styles.emptyHint}>Tạo phòng mới để bắt đầu!</p>
            </div>
          ) : (
            <div className={styles.roomList}>
              <AnimatePresence>
                {availableRooms.map((room) => (
                  <motion.div
                    key={room.id}
                    className={styles.roomItem}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className={styles.roomInfo}>
                      <div className={styles.roomHeader}>
                        <span className={styles.roomId}>#{room.id}</span>
                        <span className={styles.roomStatus}>⏳ Đang chờ</span>
                      </div>
                      <div className={styles.roomHost}>
                        <strong>Chủ phòng:</strong> {room.players?.X || room.hostId || "Unknown"}
                      </div>
                    </div>
                    <button
                      onClick={() => handleJoinRoom(room.id)}
                      className={styles.joinRoomBtn}
                      disabled={loading}
                    >
                      {loading ? "⏳..." : "🚀 Tham gia"}
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          <div className={styles.createSection}>
            <button
              onClick={handleCreateRoom}
              className={styles.createBtn}
              disabled={loading}
            >
              {loading ? "⏳ Đang tạo..." : "➕ Tạo phòng mới"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <motion.div
          className={styles.error}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.div>
      )}
    </motion.div>
  );
}
