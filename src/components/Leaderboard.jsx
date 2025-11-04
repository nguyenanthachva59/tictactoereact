import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "../styles/Leaderboard.module.css";
import { listenTopScores } from "../firebase/scoreService";

export default function Leaderboard({ isDark }) {
  const [scores, setScores] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    
    const unsubscribe = listenTopScores((data) => {
      setScores(data);
    });

    return () => unsubscribe(); // cleanup khi unmount
  }, []);

  const visibleScores = showAll ? scores.slice(0, 10) : scores.slice(0, 3);

  return (
    <motion.div
      className={`${styles.leaderboard} ${isDark ? styles.dark : ""}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2>🏆 Bảng xếp hạng</h2>

      <div
        className={`${styles.listWrapper} ${showAll ? styles.expanded : ""}`}
      >
        <AnimatePresence>
          {visibleScores.map((item, index) => (
            <motion.div
              key={item.id}
              className={`${styles.item} ${
                index === 0
                  ? styles.gold
                  : index === 1
                  ? styles.silver
                  : index === 2
                  ? styles.bronze
                  : ""
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <span className={styles.rank}>#{index + 1}</span>
              <span className={styles.name}>{item.name}</span>
              <span className={styles.score}>{item.score}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <button
        className={styles.toggleBtn}
        onClick={() => setShowAll(!showAll)}
      >
        {showAll ? "▲ Thu gọn" : "▼ Xem thêm"}
      </button>
    </motion.div>
  );
}
