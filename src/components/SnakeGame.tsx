import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const SPEED_INCREMENT = 2;
const MIN_SPEED = 50;
const DIFFICULTIES: { id: Difficulty; label: string; speed: number }[] = [
  { id: 'EASY', label: 'Easy', speed: 220 },
  { id: 'MEDIUM', label: 'Medium', speed: 150 },
  { id: 'HARD', label: 'Hard', speed: 100 },
];

function generateFood(snake: Point[]): Point | null {
  const occupied = new Set(snake.map(({ x, y }) => y * GRID_SIZE + x));
  const available: Point[] = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(y * GRID_SIZE + x)) available.push({ x, y });
    }
  }

  return available[Math.floor(Math.random() * available.length)] ?? null;
}

function readHighScore(): number {
  const savedHighScore = window.localStorage.getItem('neonSnakeHighScore');
  const parsedHighScore = Number(savedHighScore);
  return Number.isSafeInteger(parsedHighScore) && parsedHighScore >= 0 ? parsedHighScore : 0;
}

function DifficultyPicker({
  selected,
  onSelect,
}: {
  selected: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
}) {
  return (
    <fieldset className="w-full max-w-sm">
      <legend className="mb-2 w-full text-center text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-300">
        Select Difficulty
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {DIFFICULTIES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => onSelect(id)}
            className={`border px-2 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              selected === id
                ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200 shadow-[0_0_12px_rgba(217,70,239,0.3)]'
                : 'border-white/20 bg-black/50 text-white/60 hover:border-cyan-400 hover:text-cyan-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point | null>(() => generateFood(INITIAL_SNAKE));
  const [hasStarted, setHasStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(readHighScore);
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');

  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const directionRef = useRef<Direction>('UP');
  const nextDirectionRef = useRef<Direction>('UP');
  const scoreRef = useRef(score);
  const highScoreRef = useRef(highScore);
  const hasStartedRef = useRef(hasStarted);
  const isGameOverRef = useRef(isGameOver);
  const isPausedRef = useRef(isPaused);

  const finishGame = useCallback(() => {
    setIsGameOver(true);
    isGameOverRef.current = true;
    setIsPaused(false);
    isPausedRef.current = false;
  }, []);

  const startGame = useCallback(() => {
    const initialSnake = INITIAL_SNAKE.map((segment) => ({ ...segment }));
    const initialFood = generateFood(initialSnake);
    snakeRef.current = initialSnake;
    foodRef.current = initialFood;
    directionRef.current = 'UP';
    nextDirectionRef.current = 'UP';
    scoreRef.current = 0;
    hasStartedRef.current = true;
    isGameOverRef.current = false;
    isPausedRef.current = false;
    setSnake(initialSnake);
    setFood(initialFood);
    setScore(0);
    setHasStarted(true);
    setIsGameOver(false);
    setIsPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    if (!hasStartedRef.current || isGameOverRef.current) return;
    const nextPaused = !isPausedRef.current;
    isPausedRef.current = nextPaused;
    setIsPaused(nextPaused);
  }, []);

  const changeDirection = useCallback((nextDirection: Direction) => {
    const currentDirection = directionRef.current;
    const pendingDirection = nextDirectionRef.current;
    const isOpposite = (first: Direction, second: Direction) =>
      (first === 'UP' && second === 'DOWN') ||
      (first === 'DOWN' && second === 'UP') ||
      (first === 'LEFT' && second === 'RIGHT') ||
      (first === 'RIGHT' && second === 'LEFT');

    if (isOpposite(nextDirection, currentDirection) || isOpposite(nextDirection, pendingDirection)) {
      return;
    }
    nextDirectionRef.current = nextDirection;
  }, []);

  const moveSnake = useCallback(() => {
    if (!hasStartedRef.current || isGameOverRef.current || isPausedRef.current) return;

    const currentSnake = snakeRef.current;
    const head = currentSnake[0];
    const nextDirection = nextDirectionRef.current;
    const newHead = { ...head };

    switch (nextDirection) {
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

    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      finishGame();
      return;
    }

    const currentFood = foodRef.current;
    const isEating = currentFood !== null && newHead.x === currentFood.x && newHead.y === currentFood.y;
    const collisionSegments = isEating ? currentSnake : currentSnake.slice(0, -1);
    if (collisionSegments.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      finishGame();
      return;
    }

    const newSnake = [newHead, ...currentSnake];
    if (isEating) {
      const nextScore = scoreRef.current + 10;
      scoreRef.current = nextScore;
      setScore(nextScore);
      if (nextScore > highScoreRef.current) {
        highScoreRef.current = nextScore;
        setHighScore(nextScore);
        window.localStorage.setItem('neonSnakeHighScore', nextScore.toString());
      }

      const nextFood = generateFood(newSnake);
      foodRef.current = nextFood;
      setFood(nextFood);
      if (nextFood === null) finishGame();
    } else {
      newSnake.pop();
    }

    directionRef.current = nextDirection;
    snakeRef.current = newSnake;
    setSnake(newSnake);
  }, [finishGame]);

  useEffect(() => {
    if (!hasStarted || isGameOver || isPaused) return;

    const baseSpeed = DIFFICULTIES.find(({ id }) => id === difficulty)?.speed ?? 150;
    const currentSpeed = Math.max(MIN_SPEED, baseSpeed - (score / 10) * SPEED_INCREMENT);
    const intervalId = window.setInterval(moveSnake, currentSpeed);
    return () => window.clearInterval(intervalId);
  }, [difficulty, hasStarted, isGameOver, isPaused, moveSnake, score]);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName))
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const isDirectionKey = [
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        'w',
        'a',
        's',
        'd',
      ].includes(key);

      if (isDirectionKey || event.code === 'Space') event.preventDefault();

      if (!hasStartedRef.current) {
        if (key === 'enter') startGame();
        return;
      }

      if (isGameOverRef.current) {
        if (key === 'enter') startGame();
        return;
      }

      if (event.code === 'Space') {
        togglePause();
        return;
      }

      switch (key) {
        case 'arrowup':
        case 'w':
          changeDirection('UP');
          break;
        case 'arrowdown':
        case 's':
          changeDirection('DOWN');
          break;
        case 'arrowleft':
        case 'a':
          changeDirection('LEFT');
          break;
        case 'arrowright':
        case 'd':
          changeDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [changeDirection, startGame, togglePause]);

  const handleTouchDirection = (event: PointerEvent<HTMLButtonElement>, direction: Direction) => {
    event.preventDefault();
    changeDirection(direction);
  };

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-6 flex w-full max-w-[500px] items-end justify-between">
        <div className="rounded-sm border-2 border-cyan-500 bg-[#111] px-4 py-2 shadow-[4px_4px_0px_#06b6d4] md:px-6">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-cyan-500">Current Score</p>
          <p className="whitespace-pre font-mono text-3xl leading-none text-white md:text-4xl">
            {score.toString().padStart(5, '0')}
          </p>
        </div>
        <div className="text-right">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-fuchsia-500">High Score</p>
          <p className="whitespace-pre font-mono text-2xl text-fuchsia-300 drop-shadow-[0_0_8px_rgba(217,70,239,0.5)] md:text-3xl">
            {highScore.toString().padStart(5, '0')}
          </p>
        </div>
      </div>

      <div
        className="relative flex items-center justify-center overflow-hidden rounded-xl border-2 border-white/20 bg-black shadow-[0_0_50px_rgba(0,0,0,1)]"
        style={{ width: 'min(90vw, 500px)', height: 'min(90vw, 500px)' }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
            backgroundSize: `calc(100% / ${GRID_SIZE}) calc(100% / ${GRID_SIZE})`,
          }}
        />

        <div className="absolute inset-0">
          {snake.map((segment, index) => (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className={`absolute rounded-sm transition-all duration-75 ease-linear ${
                index === 0
                  ? 'z-10 bg-cyan-400 shadow-[0_0_15px_#22d3ee]'
                  : 'z-0 bg-cyan-500 opacity-80'
              }`}
              style={{
                left: `${(segment.x / GRID_SIZE) * 100}%`,
                top: `${(segment.y / GRID_SIZE) * 100}%`,
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`,
              }}
            />
          ))}

          {food && (
            <div
              className="absolute animate-pulse rounded-full bg-fuchsia-500 shadow-[0_0_20px_#d946ef]"
              style={{
                left: `${(food.x / GRID_SIZE) * 100}%`,
                top: `${(food.y / GRID_SIZE) * 100}%`,
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`,
              }}
            />
          )}
        </div>

        {!hasStarted && !isGameOver && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#050505]/90 p-5 text-center backdrop-blur-sm">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.35em] text-cyan-300">Welcome, player</p>
              <h2 className="text-3xl font-black italic uppercase tracking-widest text-transparent drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text sm:text-4xl">
                Ready to play?
              </h2>
            </div>
            <DifficultyPicker selected={difficulty} onSelect={setDifficulty} />
            <p className="text-xs leading-relaxed text-white/60">
              Move with <span className="font-bold text-cyan-300">WASD</span> or the arrow keys.
              <br />
              Press <span className="font-bold text-fuchsia-300">Space</span> to pause.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="cursor-pointer rounded-sm border-2 border-cyan-400 bg-cyan-500/10 px-8 py-3 font-bold uppercase tracking-[0.2em] text-cyan-200 shadow-[4px_4px_0px_#06b6d4] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-cyan-400 hover:text-black hover:shadow-[2px_2px_0px_#06b6d4]"
            >
              Start Game
            </button>
          </div>
        )}

        {isGameOver && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#050505]/90 p-5 text-center backdrop-blur-sm">
            <h2 className="text-3xl font-black italic uppercase tracking-widest text-transparent bg-gradient-to-r from-fuchsia-400 to-yellow-400 bg-clip-text drop-shadow-[0_0_10px_rgba(217,70,239,0.5)] sm:text-4xl">
              System Failure
            </h2>
            <p className="font-mono text-sm uppercase text-white/70">
              Final Score: {score.toString().padStart(5, '0')}
            </p>
            <DifficultyPicker selected={difficulty} onSelect={setDifficulty} />
            <button
              type="button"
              onClick={startGame}
              className="cursor-pointer rounded-sm border-2 border-cyan-500 bg-[#111] px-6 py-3 font-bold uppercase tracking-wider text-cyan-500 shadow-[4px_4px_0px_#06b6d4] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-cyan-500 hover:text-black hover:shadow-[2px_2px_0px_#06b6d4]"
            >
              Restart Game
            </button>
          </div>
        )}

        {hasStarted && !isGameOver && isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center border-2 border-yellow-400 bg-[#050505]/70">
            <h2 className="animate-pulse text-3xl font-black italic uppercase tracking-widest text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]">
              Paused
            </h2>
            <p className="mt-4 font-mono text-sm uppercase text-white/60">Press [SPACE] to resume</p>
          </div>
        )}
      </div>

      {hasStarted && !isGameOver && (
        <>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={togglePause}
              className="rounded-sm border border-yellow-400/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-yellow-300 transition-colors hover:bg-yellow-400 hover:text-black"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={startGame}
              className="rounded-sm border border-fuchsia-500/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-fuchsia-300 transition-colors hover:bg-fuchsia-500 hover:text-black"
            >
              Restart
            </button>
          </div>

          <div
            aria-label="Touch controls"
            className="mt-5 grid grid-cols-3 gap-2 touch-none select-none lg:hidden"
          >
            <span />
            <button
              type="button"
              aria-label="Move up"
              onPointerDown={(event) => handleTouchDirection(event, 'UP')}
              className="flex h-12 w-16 items-center justify-center rounded border border-cyan-400/70 bg-cyan-500/10 text-cyan-200 active:bg-cyan-400 active:text-black"
            >
              <ArrowUp aria-hidden="true" />
              <span className="sr-only">Up</span>
            </button>
            <span />
            <button
              type="button"
              aria-label="Move left"
              onPointerDown={(event) => handleTouchDirection(event, 'LEFT')}
              className="flex h-12 w-16 items-center justify-center rounded border border-cyan-400/70 bg-cyan-500/10 text-cyan-200 active:bg-cyan-400 active:text-black"
            >
              <ArrowLeft aria-hidden="true" />
              <span className="sr-only">Left</span>
            </button>
            <button
              type="button"
              aria-label="Move down"
              onPointerDown={(event) => handleTouchDirection(event, 'DOWN')}
              className="flex h-12 w-16 items-center justify-center rounded border border-cyan-400/70 bg-cyan-500/10 text-cyan-200 active:bg-cyan-400 active:text-black"
            >
              <ArrowDown aria-hidden="true" />
              <span className="sr-only">Down</span>
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={(event) => handleTouchDirection(event, 'RIGHT')}
              className="flex h-12 w-16 items-center justify-center rounded border border-cyan-400/70 bg-cyan-500/10 text-cyan-200 active:bg-cyan-400 active:text-black"
            >
              <ArrowRight aria-hidden="true" />
              <span className="sr-only">Right</span>
            </button>
          </div>
        </>
      )}

      <div className="mt-5 rounded-full border border-white/20 bg-black/80 px-4 py-1 text-center text-[10px] uppercase tracking-widest text-white/40">
        WASD / Arrows to Move &bull; Space to Pause
      </div>
    </div>
  );
}
