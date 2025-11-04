import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from '../styles/Navbar.module.css'
import Leaderboard from './Leaderboard'
import Login from './Login'

export default function Navbar({ isDark, user, setUser }) {
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  const handleToggleLeaderboard = () => {
    setShowLeaderboard(!showLeaderboard)
    if (showLogin) setShowLogin(false)
  }

  const handleToggleLogin = () => {
    setShowLogin(!showLogin)
    if (showLeaderboard) setShowLeaderboard(false)
  }

  return (
    <nav className={`${styles.navbar} ${isDark ? styles.dark : ''}`}>
      <div className={styles.navContent}>
        <div className={styles.navLeft}>
          <button
            onClick={handleToggleLeaderboard}
            className={`${styles.navBtn} ${showLeaderboard ? styles.active : ''}`}
          >
            🏆 Bảng xếp hạng
          </button>
          <button
            onClick={handleToggleLogin}
            className={`${styles.navBtn} ${showLogin ? styles.active : ''}`}
          >
            {user ? '👤 ' + user.displayName : '🔑 Đăng nhập'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {(showLeaderboard || showLogin) && (
          <motion.div
            className={styles.dropdownContainer}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {showLeaderboard && (
              <motion.div
                className={styles.dropdown}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
              >
                <Leaderboard isDark={isDark} />
              </motion.div>
            )}
            {showLogin && (
              <motion.div
                className={styles.dropdown}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
              >
                <Login user={user} setUser={setUser} />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

