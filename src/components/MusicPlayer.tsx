import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music } from 'lucide-react';

const TRACKS = [
  {
    title: 'Cyberpunk City Drive',
    artist: 'AI Gen Audio 1',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    title: 'Neon Lights Synthesia',
    artist: 'AI Gen Audio 2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    title: 'Retro Arcade Beats',
    artist: 'AI Gen Audio 3',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(TRACKS[currentTrackIndex].url);
    
    const audio = audioRef.current;
    
    const setAudioData = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };

    const setAudioTime = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    
    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleEnded);

    if (isPlaying) {
      audio.play().catch((err) => console.log('Audio autoplay prevented:', err));
    }

    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (audioRef.current === audio) audioRef.current = null;
    };
  }, [currentTrackIndex]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch((err) => console.log('Play prevented:', err));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.muted = isMuted;
  }, [isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };
  
  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60) || 0;
    const secs = Math.floor(seconds % 60) || 0;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-[#111] border-t-2 border-fuchsia-500 flex flex-col md:flex-row items-center px-4 py-6 md:px-8 gap-6 md:gap-12 mt-4 rounded-b-xl border-x-2 border-b-2 border-x-[#1a1a1a] border-b-[#1a1a1a]">
      <div className="flex items-center gap-4 w-full md:w-64 shrink-0">
        <div className="w-12 h-12 bg-gradient-to-tr from-cyan-600 to-fuchsia-600 rounded flex items-center justify-center">
          <Music className="text-white w-6 h-6" />
        </div>
        <div className="flex-1 overflow-hidden text-left">
          <p className="font-bold text-sm leading-none truncate text-white">
            {TRACKS[currentTrackIndex].title}
          </p>
          <p className="text-xs text-fuchsia-400 truncate mt-1">
            {TRACKS[currentTrackIndex].artist}
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center gap-3 w-full">
        <div className="flex items-center gap-8">
          <button 
            onClick={handlePrev}
            className="text-white/40 hover:text-white transition-colors focus:outline-none"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full border-2 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors focus:outline-none"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-1" />
            )}
          </button>
          
          <button 
            onClick={handleNext}
            className="text-white/40 hover:text-white transition-colors focus:outline-none"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] font-mono text-white/40 w-8 text-right shrink-0">
            {formatTime((duration * progress) / 100)}
          </span>
          <div className="flex-1 h-1 bg-white/10 relative">
            <div 
              className="absolute top-0 left-0 h-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] transition-all duration-100 ease-linear"
              style={{ width: `${progress || 0}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-white/40 w-8 shrink-0">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      <div className="w-full md:w-64 shrink-0 flex justify-center md:justify-end items-center gap-4">
        <div className="text-right flex items-center gap-4">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="text-white/40 hover:text-white transition-colors focus:outline-none uppercase text-[10px] font-bold"
          >
            {isMuted ? 'Muted' : 'Volume'}
          </button>
          <div className="flex gap-1">
            <div className={`w-1 h-3 ${isMuted ? 'bg-white/20' : 'bg-cyan-400'}`}></div>
            <div className={`w-1 h-3 ${isMuted ? 'bg-white/20' : 'bg-cyan-400'}`}></div>
            <div className={`w-1 h-3 ${isMuted ? 'bg-white/20' : 'bg-cyan-400'}`}></div>
            <div className={`w-1 h-3 ${isMuted ? 'bg-white/20' : 'bg-white/20'}`}></div>
            <div className={`w-1 h-3 bg-white/20`}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
