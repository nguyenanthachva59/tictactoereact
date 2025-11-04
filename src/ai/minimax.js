// Hybrid AI: perfect minimax for 3x3, Monte-Carlo random playouts for larger boards

function winner(board, size){
  // rows
  for(let r=0;r<size;r++){
    const start = r*size
    const first = board[start]
    if(!first) continue
    let ok = true
    for(let k=1;k<size;k++) if(board[start+k] !== first){ ok=false; break }
    if(ok) return first
  }
  // cols
  for(let c=0;c<size;c++){
    const first = board[c]
    if(!first) continue
    let ok = true
    for(let k=1;k<size;k++) if(board[c + k*size] !== first){ ok=false; break }
    if(ok) return first
  }
  // main diag
  const fmain = board[0]
  if(fmain){
    let ok = true
    for(let i=1;i<size;i++) if(board[i*(size+1)] !== fmain){ ok=false; break }
    if(ok) return fmain
  }
  // anti diag
  const fant = board[size-1]
  if(fant){
    let ok = true
    for(let i=1;i<size;i++){
      const idx = (i+1)*(size-1)
      if(board[idx] !== fant){ ok=false; break }
    }
    if(ok) return fant
  }
  return null
}

function isBoardFull(board){
  return board.every(Boolean)
}

// Perfect minimax for 3x3
function minimax3(board, depth, isMax, ai, hu){
  const w = winner(board, 3)
  if(w === ai) return 10 - depth
  if(w === hu) return depth - 10
  if(isBoardFull(board)) return 0

  if(isMax){
    let best = -Infinity
    for(let i=0;i<9;i++) if(!board[i]){
      board[i]=ai
      best = Math.max(best, minimax3(board, depth+1, false, ai, hu))
      board[i]=null
    }
    return best
  } else {
    let best = Infinity
    for(let i=0;i<9;i++) if(!board[i]){
      board[i]=hu
      best = Math.min(best, minimax3(board, depth+1, true, ai, hu))
      board[i]=null
    }
    return best
  }
}

// Monte-Carlo random playout for larger boards
function randomPlayoutResult(startBoard, currentPlayer, size){
  const board = startBoard.slice()
  const players = ['X','O']
  let cur = currentPlayer
  while(true){
    const w = winner(board, size)
    if(w) return w
    if(isBoardFull(board)) return null
    const empties = []
    for(let i=0;i<board.length;i++) if(!board[i]) empties.push(i)
    const idx = empties[Math.floor(Math.random()*empties.length)]
    board[idx] = cur
    cur = cur === 'X' ? 'O' : 'X'
  }
}

export function bestMove(board, aiPlayer, size = 3){
  const hu = aiPlayer === 'X' ? 'O' : 'X'
  // if empty, pick center-ish
  if(board.every(v=>!v)){
    const center = Math.floor(board.length/2)
    if(!board[center]) return center
  }

  if(size === 3){
    // perfect play
    let bestScore = -Infinity
    let move = null
    for(let i=0;i<9;i++){
      if(!board[i]){
        board[i]=aiPlayer
        const score = minimax3(board, 0, false, aiPlayer, hu)
        board[i]=null
        if(score>bestScore){ bestScore = score; move = i }
      }
    }
    return move
  }

  // For 4x4 and 5x5 use lightweight Monte-Carlo playouts
  const empties = []
  for(let i=0;i<board.length;i++) if(!board[i]) empties.push(i)
  if(empties.length === 1) return empties[0]

  // adapt sims per move based on board size and available moves
  const base = size === 4 ? 120 : 60
  const simsPerMove = Math.max(24, Math.floor(base * (9 / Math.max(empties.length, 6))))

  let bestRate = -Infinity
  let bestMoveIndex = empties[0]

  for(const m of empties){
    let wins = 0
    let plays = 0
    for(let s=0;s<simsPerMove;s++){
      const bcopy = board.slice()
      bcopy[m] = aiPlayer
      const nextPlayer = hu
      const res = randomPlayoutResult(bcopy, nextPlayer, size)
      if(res === aiPlayer) wins += 1
      else if(res === null) wins += 0.5
      plays++
    }
    const rate = wins / plays
    if(rate > bestRate){ bestRate = rate; bestMoveIndex = m }
  }

  return bestMoveIndex
}
