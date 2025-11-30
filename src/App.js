import { useState } from 'react';

function Square({ value, onSquareClick, highlight }) {
  return (
    <button 
      className={`square ${highlight ? 'highlight' : ''}`} 
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay, winningSquares }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const result = calculateWinner(squares);
  const winner = result ? result.player : null;
  const isBoardFull = squares.every(square => square !== null);
  
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else if (isBoardFull) {
    status = 'It\'s a Draw!';
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      {[0, 1, 2].map((row) => (
        <div key={row} className="board-row">
          {[0, 1, 2].map((col) => {
            const index = row * 3 + col;
            const isWinning = winningSquares && winningSquares.includes(index);
            return (
              <Square
                key={index}
                value={squares[index]}
                onSquareClick={() => handleClick(index)}
                highlight={isWinning}
              />
            );
          })}
        </div>
      ))}
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

 
  function getLastMoveLocation(move) {
    if (move === 0) return null;
    
    const prevSquares = history[move - 1];
    const currentSquares = history[move];
    
    for (let i = 0; i < 9; i++) {
      if (prevSquares[i] !== currentSquares[i]) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        return { row: row + 1, col: col + 1, player: currentSquares[i] };
      }
    }
    return null;
  }

  const moves = history.map((squares, move) => {
    let description;
    const location = getLastMoveLocation(move);
    
    if (move > 0) {
      description = `You are on move #${move}`;
      if (location) {
        description += ` (${location.player} at row ${location.row}, col ${location.col})`;
      }
    } else {
      description = 'Go to game start';
    }
    
    return (
      <li key={move}>
        <text onClick={() => jumpTo(move)}>
          {move === currentMove ? <b>{description}</b> : description}
        </text>
      </li>
    );
  });

  const displayMoves = isAscending ? moves : moves.slice().reverse();

  return (
    <div className="game">
      <div className="game-board">
        <Board 
          xIsNext={xIsNext} 
          squares={currentSquares} 
          onPlay={handlePlay}
          winningSquares={calculateWinningSquares(currentSquares)}
        />
      </div>
      <div className="game-info">
        <button 
          className="sort-button"
          onClick={() => setIsAscending(!isAscending)}
        >
          {isAscending ? '↓ Descending' : '↑ Ascending'}
        </button>
        <ol>{displayMoves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { player: squares[a], squares: [a, b, c] };
    }
  }
  return null;
}

function calculateWinningSquares(squares) {
  const result = calculateWinner(squares);
  return result ? result.squares : null;
}