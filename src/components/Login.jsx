import React from "react";
import { motion } from "framer-motion";
import styles from "../styles/Login.module.css";
import { loginWithGoogle, logout } from "../firebase/firebaseConfig";

export default function Login({ user, setUser }) {
  async function handleLogin() {
    const u = await loginWithGoogle();
    console.log("User info:", u);
    if (u) setUser(u);
  }

  async function handleLogout() {
    await logout();
    console.log("Đã đăng xuất");
    setUser(null);
  }

  return (
    <motion.div
      className={styles.loginBox}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {user ? (
        <div className={styles.loggedIn}>
          <img
            src={user.photoURL || "https://i.imgur.com/5M0p2xX.png"}
            alt="avatar"
            className={styles.avatar}
          />
          <span>{user.displayName}</span>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            🚪 Đăng xuất
          </button>
        </div>
      ) : (
        <button onClick={handleLogin} className={styles.loginBtn}>
          🔑 Đăng nhập Google
        </button>
      )}
    </motion.div>
  );
}
