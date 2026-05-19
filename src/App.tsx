/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 md:p-6 font-sans relative overflow-hidden">
      <div className="z-10 w-full max-w-5xl flex flex-col bg-[#050505] border-8 border-[#1a1a1a] rounded-xl p-4 md:p-8 flex-1">
        <header className="flex flex-col md:flex-row justify-between items-center md:items-end mb-8 gap-4 text-center md:text-left">
          <div>
            <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-400 uppercase">
              Neon Synth Snake
            </h1>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-400 font-bold opacity-80 mt-1">Rhythm-Based Arcade Interface v2.4</p>
          </div>
        </header>

        <div className="flex flex-col items-center gap-8 w-full">
          <SnakeGame />
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
