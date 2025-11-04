import React from 'react'
import styles from '../styles/App.module.css'

export default function Controls({ mode, setMode, reset, status, boardSize, setBoardSize }) {

  return (
    <div className={styles.controls}>
      <div className={styles.modeBtns}>
        <button
          onClick={() => setMode('pvp')}
          className={mode === 'pvp' ? styles.active : ''}
        >
          2 Người
        </button>
        <button
          onClick={() => setMode('ai')}
          className={mode === 'ai' ? styles.active : ''}
        >
          Chơi với máy
        </button>
        <div className={styles.sizeBtns}>
          <button onClick={() => setBoardSize(3)} className={boardSize === 3 ? styles.active : ''}>3x3</button>
          <button onClick={() => setBoardSize(4)} className={boardSize === 4 ? styles.active : ''}>4x4</button>
          <button onClick={() => setBoardSize(5)} className={boardSize === 5 ? styles.active : ''}>5x5</button>
        </div>
      </div>
      <div className={styles.info}>
        <span>{status}</span>
        <button onClick={reset}>🔁</button>
      </div>

      
    </div>
  )
}
