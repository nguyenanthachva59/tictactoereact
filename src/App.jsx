import React, { useState, useEffect, useRef } from 'react'
import Board from './components/Board'
import Controls from './components/Controls'
import GalaxyGrid from './components/GalaxyGrid'
import styles from './styles/App.module.css'
import { motion } from 'framer-motion'
import { bestMove } from './ai/minimax'



export default function App() {
  const [size, setSize] = useState(3)
  const [board, setBoard] = useState(() => Array(3 * 3).fill(null))
  const [current, setCurrent] = useState('X')
  const [status, setStatus] = useState('Lượt của X')
  const [mode, setMode] = useState('pvp') // 'pvp' | 'ai'
  const sceneRef = useRef(null)

  // Set dark mode by default
  useEffect(() => {
    document.body.classList.add('dark')
  }, [])

  useEffect(() => {
    const node = sceneRef.current
    if (!node) return undefined

    const state = { x: 0, y: 0, frame: null }

    const apply = () => {
      node.style.setProperty('--parallaxX', state.x.toFixed(4))
      node.style.setProperty('--parallaxY', state.y.toFixed(4))
      state.frame = null
    }

    const handlePointerMove = (event) => {
      const { innerWidth, innerHeight } = window
      const x = (event.clientX / innerWidth) * 2 - 1
      const y = (event.clientY / innerHeight) * 2 - 1
      state.x = Math.max(-1, Math.min(1, x))
      state.y = Math.max(-1, Math.min(1, y))
      if (state.frame === null) {
        state.frame = requestAnimationFrame(apply)
      }
    }

    const reset = () => {
      state.x = 0
      state.y = 0
      if (state.frame === null) state.frame = requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerleave', reset)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', reset)
      if (state.frame !== null) cancelAnimationFrame(state.frame)
    }
  }, [])

  // Nếu là AI và đến lượt O thì gọi AI
  useEffect(() => {
    if (mode === 'ai' && current === 'O') {
      const i = bestMove(board, 'O', size)
      if (i !== null) play(i)
    }
  }, [board, current, mode])

  // Online mode removed

  function play(index) {
    if (board[index] || checkWinner(board, size) || checkDraw(board)) return
    const newBoard = [...board]
    newBoard[index] = current
    setBoard(newBoard)

    const winner = checkWinner(newBoard, size)
    if (winner) {
      setStatus(`🎉 Người chơi ${winner} thắng!`)
      return
    }

    if (checkDraw(newBoard)) {
      setStatus('🤝 Hòa!')
      return
    }

    const next = current === 'X' ? 'O' : 'X'
    setCurrent(next)
    setStatus(`Lượt của ${next}`)
}

  function reset() {
    setBoard(Array(size * size).fill(null))
    setCurrent('X')
    setStatus('Lượt của X')
  }

  function handleSizeChange(newSize) {
    if (newSize === size) return
    setSize(newSize)
    setBoard(Array(newSize * newSize).fill(null))
    setCurrent('X')
    setStatus('Lượt của X')
  }

  return (
    <div ref={sceneRef} className={`${styles.app} ${styles.dark}`}>
      <GalaxyGrid neon={'#66e0ff'} count={700} isDark={true} />
      <motion.h1
        className={`${styles.title} ${styles.parallaxStrong}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        🎮 Tic Tac Toe
      </motion.h1>

      <div className={`${styles.section} ${styles.parallaxMedium}`}>
        <Controls
          mode={mode}
          setMode={setMode}
          reset={reset}
          status={status}
          boardSize={size}
          setBoardSize={handleSizeChange}
        />
      </div>
      <div className={`${styles.boardContainer} ${styles.parallaxStrong}`}>
        <Board board={board} onPlay={play} size={size} />
      </div>
    </div>
  )
}

/* helper checks */
function checkWinner(b, size) {
  // rows
  for (let r = 0; r < size; r++) {
    const start = r * size
    const first = b[start]
    if (!first) continue
    let ok = true
    for (let k = 1; k < size; k++) if (b[start + k] !== first) { ok = false; break }
    if (ok) return first
  }
  // cols
  for (let c = 0; c < size; c++) {
    const first = b[c]
    if (!first) continue
    let ok = true
    for (let k = 1; k < size; k++) if (b[c + k * size] !== first) { ok = false; break }
    if (ok) return first
  }
  // main diagonal
  const firstMain = b[0]
  if (firstMain) {
    let ok = true
    for (let i = 1; i < size; i++) if (b[i * (size + 1)] !== firstMain) { ok = false; break }
    if (ok) return firstMain
  }
  // anti diagonal
  // anti diagonal (indices: size-1, 2*(size-1), ..., size*(size-1))
  const antiFirst = b[size - 1]
  if (antiFirst) {
    let ok = true
    for (let i = 1; i < size; i++) {
      const idx = (i + 1) * (size - 1)
      if (b[idx] !== antiFirst) { ok = false; break }
    }
    if (ok) return antiFirst
  }

  return null
}

function checkDraw(b) {
  return b.every(Boolean)
}
