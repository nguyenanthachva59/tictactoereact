import React from 'react'
import styles from '../styles/Board.module.css'

export default function Board({ board, onPlay, size = 3 }) {
  return (
    <div
      className={`${styles.board} ${styles.darkBoard}`}
      style={{ ['--board-size']: size }}
    >
      {board.map((v, i) => (
        <button
          key={i}
          className={styles.cell}
          onClick={() => onPlay(i)}
          data-value={v || ''}
          disabled={!!v}
        >
          {v}
        </button>
      ))}
    </div>
  )
}
