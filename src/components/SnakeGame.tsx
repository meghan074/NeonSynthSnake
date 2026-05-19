import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2; // Milliseconds decrease per food eaten
const MIN_SPEED = 50;

function generateFood(snake: Point[]): Point {
  let newFood: Point;
  let isOccupied: boolean;
  do {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // eslint-disable-next-line no-loop-func
    isOccupied = snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
  } while (isOccupied);
  return newFood;
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('UP');
  const [nextDirection, setNextDirection] = useState<Direction>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameIntervalRef = useRef<number | null>(null);

  // Initialize high score from localStorage (if any)
  useEffect(() => {
    const savedHighScore = localStorage.getItem('neonSnakeHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
    setFood(generateFood(snake));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const scoreRef = useRef(score);
  const highScoreRef = useRef(highScore);
  const foodRef = useRef(food);
  const snakeRef = useRef(snake);
  const nextDirectionRef = useRef(nextDirection);

  // Sync refs with state for use inside interval callback without dependency issues
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { highScoreRef.current = highScore; }, [highScore]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { nextDirectionRef.current = nextDirection; }, [nextDirection]);

  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (isGameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      if (e.key === ' ') {
        setIsPaused((p) => !p);
        e.preventDefault();
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction !== 'DOWN') setNextDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction !== 'UP') setNextDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction !== 'RIGHT') setNextDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction !== 'LEFT') setNextDirection('RIGHT');
          break;
      }
    },
    [direction, isGameOver] // We can access latest state via callback later
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const handleGameOver = useCallback(() => {
    setIsGameOver(true);
    const finalScore = scoreRef.current;
    if (finalScore > highScoreRef.current) {
      setHighScore(finalScore);
      localStorage.setItem('neonSnakeHighScore', finalScore.toString());
    }
  }, []);

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    const currentSnake = snakeRef.current;
    const head = currentSnake[0];
    const newHead = { ...head };
    const currentNextDirection = nextDirectionRef.current;

    switch (currentNextDirection) {
      case 'UP':
        newHead.y -= 1;
        break;
      case 'DOWN':
        newHead.y += 1;
        break;
      case 'LEFT':
        newHead.x -= 1;
        break;
      case 'RIGHT':
        newHead.x += 1;
        break;
    }

    // Check collision with walls
    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      handleGameOver();
      return;
    }

    // Check collision with self
    if (currentSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      handleGameOver();
      return;
    }

    const newSnake = [newHead, ...currentSnake];
    const currentFood = foodRef.current;

    // Check food collision
    if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
      setScore((s) => s + 10);
      setFood(generateFood(newSnake));
    } else {
      newSnake.pop(); // Remove tail if not eating
    }

    setDirection(currentNextDirection);
    setSnake(newSnake);
  }, [isGameOver, isPaused, handleGameOver]);

  useEffect(() => {
    if (isGameOver || isPaused) {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
      return;
    }

    const currentSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - (score / 10) * SPEED_INCREMENT);
    
    gameIntervalRef.current = window.setInterval(moveSnake, currentSpeed);

    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    };
  }, [moveSnake, isGameOver, isPaused, score]);

  const resetGame = () => {
    const initSnake = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 },
    ];
    setSnake(initSnake);
    setFood(generateFood(initSnake));
    setDirection('UP');
    setNextDirection('UP');
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full max-w-[500px] flex justify-between items-end mb-6">
        <div className="bg-[#111] border-2 border-cyan-500 px-4 md:px-6 py-2 rounded-sm shadow-[4px_4px_0px_#06b6d4]">
          <p className="text-[10px] uppercase text-cyan-500 font-bold tracking-widest mb-1">Current Score</p>
          <p className="text-3xl md:text-4xl font-mono leading-none text-white whitespace-pre">
            {score.toString().padStart(5, '0')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase text-fuchsia-500 font-bold tracking-widest mb-1">High Score</p>
          <p className="text-2xl md:text-3xl font-mono text-fuchsia-300 drop-shadow-[0_0_8px_rgba(217,70,239,0.5)] whitespace-pre">
            {highScore.toString().padStart(5, '0')}
          </p>
        </div>
      </div>

      <div 
        className="relative bg-[#000] border-2 border-white/20 rounded-xl flex items-center justify-center shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden"
        style={{
          width: 'min(90vw, 500px)',
          height: 'min(90vw, 500px)',
        }}
      >
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
            backgroundSize: `calc(100% / ${GRID_SIZE}) calc(100% / ${GRID_SIZE})`
          }}
        />

        {/* Snake & Food rendering */}
        <div className="absolute inset-0">
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute rounded-sm transition-all duration-75 ease-linear ${
                  isHead 
                    ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee] z-10' 
                    : 'bg-cyan-500 opacity-80 z-0'
                }`}
                style={{
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                }}
              />
            );
          })}
          
          <div
            className="absolute bg-fuchsia-500 rounded-full shadow-[0_0_20px_#d946ef] animate-pulse"
            style={{
              left: `${(food.x / GRID_SIZE) * 100}%`,
              top: `${(food.y / GRID_SIZE) * 100}%`,
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
            }}
          />
        </div>

        {/* Overlays */}
        {isGameOver && (
          <div className="absolute inset-0 bg-[#050505]/90 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            <h2 className="text-4xl leading-[35px] font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-yellow-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.5)] mb-2 uppercase tracking-widest italic text-center">
              System Failure
            </h2>
            <p className="text-white/60 font-mono mb-6 uppercase">Final Score: {score.toString().padStart(5, '0')}</p>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-[#111] border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black font-bold rounded-sm shadow-[4px_4px_0px_#06b6d4] hover:shadow-[2px_2px_0px_#06b6d4] hover:translate-x-[2px] hover:translate-y-[2px] transition-all uppercase tracking-wider cursor-pointer"
            >
              Reboot Sequence
            </button>
          </div>
        )}

        {!isGameOver && isPaused && (
          <div className="absolute inset-0 bg-[#050505]/70 flex flex-col items-center justify-center z-20 border-2 border-yellow-400">
            <h2 className="text-3xl leading-[35px] font-black text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] uppercase tracking-widest animate-pulse italic">
              Paused
            </h2>
            <p className="text-white/60 font-mono text-sm mt-4 uppercase">
              Press [SPACE] to resume
            </p>
          </div>
        )}
      </div>
      
      <div className="px-4 py-1 mt-6 bg-black/80 border border-white/20 rounded-full text-[10px] uppercase tracking-widest text-white/40">
        Use WASD to Move &bull; Space to Pause
      </div>
    </div>
  );
}
