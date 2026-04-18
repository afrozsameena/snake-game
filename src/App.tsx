/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SquareSquare, Volume2, Skull } from 'lucide-react';
import { motion } from 'motion/react';

// === SYSTEM CONSTANTS ===
const GRID_SIZE = 20;
const CELL_SIZE = 20; 
const GAME_SPEED = 110;

const TRACKS = [
  { id: 1, title: 'SYS_ERROR_01.WAV // AI_STIMULUS', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'DATA_BREACH.MP3 // NEURAL_OVERRIDE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'CYBER_SLUDGE.MKV // NULL_POINTER', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function App() {
  // --- KINETIC SUBSYSTEM (SNAKE) ---
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState({ x: 0, y: -1 });
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);

  // --- AUDITORY SUBSYSTEM (MUSIC) ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- INITIALIZATION & LOGIC ---
  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setFood(generateFood([{ x: 10, y: 10 }]));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight', ' '].includes(e.key)) {
        e.preventDefault(); // Prevent scroll overflow
      }
      
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (isGameOver) resetGame();
          else setIsPlaying(p => !p);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver, generateFood]);

  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const tick = setInterval(() => {
      setSnake(prev => {
        const head = { x: prev[0].x + direction.x, y: prev[0].y + direction.y };

        // Wall Collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setIsGameOver(true);
          return prev;
        }

        // Self Collision
        if (prev.some(segment => segment.x === head.x && segment.y === head.y)) {
          setIsGameOver(true);
          return prev;
        }

        const newSnake = [head, ...prev];

        // Food Collision
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 13); // Creepy arbitrary score
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(tick);
  }, [isPlaying, isGameOver, direction, food, generateFood]);

  // Audio Handlers
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isAudioPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsAudioPlaying(!isAudioPlaying);
  };

  const handleSkip = () => {
    setCurrentTrackIndex(prev => (prev + 1) % TRACKS.length);
  };

  useEffect(() => {
    if (isAudioPlaying && audioRef.current) {
      audioRef.current.play();
    }
  }, [currentTrackIndex]);

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-4 font-mono select-none overflow-hidden tearing relative">
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrackIndex].url} 
        onEnded={handleSkip} 
        preload="auto"
      />

      {/* BACKGROUND STATIC / NOISE OVERLAY */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-screen"
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />

      {/* HEADER MATRIX */}
      <header className="mb-8 w-full max-w-3xl border-4 border-dashed border-[#00ffff] p-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-[#030303] shadow-[0_0_20px_rgba(0,255,255,0.2)]">
        <div>
          <h1 className="text-5xl md:text-7xl text-[#00ffff] glitch font-bold tracking-widest" data-text="TERMINAL_SNAKE">
            TERMINAL_SNAKE
          </h1>
          <p className="text-[#ff00ff] text-2xl mt-4 animate-pulse glitch tracking-widest" data-text={`STATUS: ${isGameOver ? "FATAL_ERROR" : isPlaying ? "EXECUTING..." : "IDLE"}`}>
            STATUS: {isGameOver ? "FATAL_ERROR" : isPlaying ? "EXECUTING..." : "IDLE"}
          </p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-[#00ffff] text-2xl tracking-widest glitch" data-text="MEM_ALLOC // SCORE">
            MEM_ALLOC // SCORE
          </p>
          <p className="text-6xl md:text-7xl text-[#ff00ff] glitch mt-2" data-text={score.toString().padStart(5, '0')}>
            {score.toString().padStart(5, '0')}
          </p>
        </div>
      </header>

      {/* VIEWPORT / CANVAS */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-[#00ffff] to-[#ff00ff] opacity-40 blur-sm group-hover:opacity-60 transition duration-1000 group-hover:duration-200" />
        
        <div className="relative bg-black border-2 border-[#ff00ff] shadow-[0_0_15px_rgba(255,0,255,0.4)] transition-all"
             style={{ width: GRID_SIZE * CELL_SIZE, height: GRID_SIZE * CELL_SIZE }}>
          
          {/* GRID RENDER */}
          {snake.map((segment, i) => (
            <motion.div 
              key={`${segment.x}-${segment.y}-${i}`}
              initial={false}
              animate={{
                 boxShadow: i === 0 ? "0 0 10px #00ffff" : "none" 
              }}
              className={`absolute border border-black ${i === 0 ? 'bg-white z-10' : 'bg-[#00ffff]'} transition-all`}
              style={{
                width: CELL_SIZE,
                height: CELL_SIZE,
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
              }}
            />
          ))}

          <motion.div 
            animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="absolute bg-[#ff00ff] border border-black shadow-[0_0_10px_#ff00ff]"
            style={{
              width: CELL_SIZE,
              height: CELL_SIZE,
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
            }}
          />

          {/* OVERLAYS */}
          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-20">
               <button 
                 onClick={() => setIsPlaying(true)}
                 className="px-6 py-3 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff]/20 transition-all uppercase tracking-widest flex items-center gap-2 glitch"
                 data-text="INIT_SEQUENCE"
               >
                 <Play className="w-5 h-5" /> INIT_SEQUENCE
               </button>
            </div>
          )}

          {isGameOver && (
            <div className="absolute inset-0 bg-red-900/40 flex flex-col items-center justify-center backdrop-blur-md z-20 border border-red-500">
               <Skull className="w-16 h-16 text-red-500 animate-bounce mb-4" />
               <h2 className="text-3xl text-red-500 font-bold tracking-widest mb-2 glitch" data-text="SYSTEM_CRASH">SYSTEM_CRASH</h2>
               <p className="text-red-300 mb-6 font-bold">SEGMENTATION FAULT</p>
               <button 
                 onClick={resetGame}
                 className="px-6 py-2 bg-red-600 text-black font-bold uppercase transition-all hover:bg-red-500 hover:shadow-[0_0_15px_red] flex items-center gap-2 relative overflow-hidden"
               >
                 <SquareSquare className="w-4 h-4" /> REBOOT_CORE
               </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 text-[#00ffff]/50 text-xs tracking-[0.2em] flex gap-4">
        <span>[ARROWS] OVERRIDE NAV</span>
        <span>[SPACE] TOGGLE EXECUTION</span>
      </div>

      {/* MULTIMEDIA CONTROL NODE */}
      <footer className="mt-8 w-full max-w-2xl border-t-2 border-[#ff00ff] pt-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-4 bg-[#0a0a0a] border border-[#00ffff]/30 px-4 py-2 hover:border-[#00ffff] transition-colors w-full md:w-auto">
          <button 
            onClick={toggleAudio}
            className="text-[#00ffff] hover:text-[#ff00ff] hover:scale-110 transition-all p-2 focus:outline-none"
          >
            {isAudioPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 border-[0.5px] border-transparent" />}
          </button>
          
          <button 
            onClick={handleSkip}
            className="text-[#00ffff] hover:text-[#ff00ff] hover:scale-110 transition-all p-2"
          >
            <SkipForward className="w-6 h-6" />
          </button>

          <div className="flex flex-col border-l border-[#00ffff]/30 pl-4 w-48">
             <span className="text-[10px] text-[#ff00ff] font-bold">STREAMING_AUDITORY_LOG:</span>
             <span className="text-sm text-[#00ffff] truncate glitch" data-text={TRACKS[currentTrackIndex].title}>
               {TRACKS[currentTrackIndex].title}
             </span>
          </div>

          {/* AUDIO VISUALIZER (FAKE) */}
          <div className="flex items-end gap-1 h-8 w-20 flex-shrink-0 ml-auto">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1.5 bg-[#ff00ff]"
                animate={{
                  height: isAudioPlaying 
                    ? [4, Math.random() * 24 + 6, Math.random() * 24 + 6, 4] 
                    : 4,
                  backgroundColor: isAudioPlaying 
                    ? (Math.random() > 0.5 ? '#ff00ff' : '#00ffff')
                    : '#ff00ff'
                }}
                transition={{
                  repeat: Infinity,
                  duration: 0.3 + Math.random() * 0.4,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 opacity-50 px-2">
          <Volume2 className="w-4 h-4 text-[#00ffff]" />
          <div className="w-24 h-1 bg-[#00ffff]/20 rounded-full overflow-hidden">
            <div className={`h-full bg-[#00ffff] ${isAudioPlaying ? 'w-full' : 'w-0'} transition-all duration-1000`} />
          </div>
        </div>

      </footer>

    </div>
  );
}
