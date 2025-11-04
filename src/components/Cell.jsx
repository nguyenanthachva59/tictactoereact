import React from 'react'
import styles from '../styles/Board.module.css'

export default function Cell({ value, onClick }) {
  return (
    <button
      className={styles.cell}
      onClick={onClick}
      data-value={value || ''}
      disabled={!!value}
    >
      {value}
    </button>
  )
}
