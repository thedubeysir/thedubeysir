import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
  SkipBack, SkipForward, ArrowLeft, Settings, PictureInPicture,
  Lock, Unlock, BrainCircuit
} from 'lucide-react';
import { VideoFile, PlaybackSpeed } from '../types';
import { getVideoInfo } from '../services/geminiService';

interface VideoPlayerProps {
  video: VideoFile;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  audioContext?: AudioContext;
  audioSourceNode?: MediaElementAudioSourceNode;
  setAudioSourceNode?: (node: MediaElementAudioSourceNode) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  video, onClose, onNext, onPrev, 
  audioContext, audioSourceNode, setAudioSourceNode 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [playbackRate, setPlaybackRate] = useState<PlaybackSpeed>(1.0);
  const [fitMode, setFitMode] = useState<'contain' | 'cover' | 'fill'>('contain');
  const [aiInfo, setAiInfo] = useState<{title: string, summary: string} | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  // Gesture State
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const controlsTimeoutRef = useRef<number | null>(null);

  // Audio Context Setup for Equalizer
  useEffect(() => {
    if (videoRef.current && audioContext && !audioSourceNode && setAudioSourceNode) {
      try {
        // Create source only once
        const source = audioContext.createMediaElementSource(videoRef.current);
        source.connect(audioContext.destination);
        setAudioSourceNode(source);
      } catch (e) {
        // Already connected or error
        console.warn("Audio node already connected or failed", e);
      }
    }
  }, [audioContext, audioSourceNode, setAudioSourceNode]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const updateTime = () => setCurrentTime(v.currentTime);
    const updateDuration = () => setDuration(v.duration);
    const onEnded = () => setIsPlaying(false);

    v.addEventListener('timeupdate', updateTime);
    v.addEventListener('loadedmetadata', updateDuration);
    v.addEventListener('ended', onEnded);

    // Auto play
    v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));

    return () => {
      v.removeEventListener('timeupdate', updateTime);
      v.removeEventListener('loadedmetadata', updateDuration);
      v.removeEventListener('ended', onEnded);
    };
  }, [video]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
    resetControlsTimer();
  };

  const resetControlsTimer = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (!isLocked) {
      controlsTimeoutRef.current = window.setTimeout(() => setShowControls(false), 3000);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (videoRef.current) videoRef.current.currentTime = time;
    setCurrentTime(time);
    resetControlsTimer();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
    resetControlsTimer();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isLocked) return;
    
    const { x, y } = touchStartRef.current;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const deltaX = currentX - x;
    const deltaY = currentY - y;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    // Determine gesture direction
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal - Seek
      // Only seek if moved significantly
      if (Math.abs(deltaX) > 20 && videoRef.current) {
        const seekTime = (deltaX / screenWidth) * 60; // 60s swipe span
        // Note: Real-time seeking might be choppy, usually better on TouchEnd, but let's try
        // videoRef.current.currentTime = Math.min(Math.max(videoRef.current.currentTime + (seekTime * 0.1), 0), duration);
      }
    } else {
      // Vertical
      if (x > screenWidth / 2) {
        // Right side - Volume
        const volChange = (deltaY / screenHeight) * -1; // Invert Y
        const newVol = Math.min(Math.max(volume + volChange * 0.1, 0), 1);
        setVolume(newVol);
        if (videoRef.current) videoRef.current.volume = newVol;
      } else {
        // Left side - Brightness
        const brightChange = (deltaY / screenHeight) * -200; // Invert Y
        setBrightness(prev => Math.min(Math.max(prev + brightChange * 0.1, 20), 150));
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAiInfo = async () => {
    setIsLoadingAi(true);
    const info = await getVideoInfo(video.name);
    setAiInfo(info);
    setIsLoadingAi(false);
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseMove={resetControlsTimer}
      onClick={resetControlsTimer}
    >
      {/* Brightness Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 bg-black"
        style={{ opacity: 1 - (brightness / 100) }}
      />

      <video
        ref={videoRef}
        src={video.url}
        className={`w-full h-full object-${fitMode} transition-all duration-200`}
        style={{ filter: `brightness(${brightness}%)` }}
        onClick={togglePlay}
        playsInline
      />

      {/* AI Info Overlay */}
      {aiInfo && (
        <div className="absolute top-20 left-4 right-4 bg-black/80 p-4 rounded-lg text-white z-40 max-w-md animate-fade-in backdrop-blur-sm border border-white/10">
           <div className="flex justify-between items-start">
             <h3 className="text-xl font-bold text-primary">{aiInfo.title}</h3>
             <button onClick={() => setAiInfo(null)} className="text-gray-400 hover:text-white">✕</button>
           </div>
           <div className="text-sm text-gray-300 mt-1">{aiInfo.year} • {aiInfo.genre} • {aiInfo.rating}</div>
           <p className="mt-2 text-sm leading-relaxed">{aiInfo.summary}</p>
        </div>
      )}

      {/* Controls Overlay */}
      {(showControls || !isPlaying) && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 bg-gradient-to-b from-black/60 via-transparent to-black/80 transition-opacity duration-300">
          
          {/* Top Bar */}
          <div className="flex justify-between items-center">
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/20 text-white">
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-white font-medium truncate flex-1 mx-4">{video.name}</h2>
            
            <div className="flex space-x-2">
               <button 
                onClick={fetchAiInfo}
                disabled={isLoadingAi}
                className={`p-2 rounded-full hover:bg-white/20 ${isLoadingAi ? 'text-gray-500' : 'text-purple-400'}`}
              >
                <BrainCircuit size={24} />
              </button>
              <button onClick={togglePiP} className="p-2 rounded-full hover:bg-white/20 text-white">
                <PictureInPicture size={24} />
              </button>
              <button 
                onClick={() => setFitMode(prev => prev === 'contain' ? 'cover' : prev === 'cover' ? 'fill' : 'contain')}
                className="p-2 rounded-full hover:bg-white/20 text-white font-bold text-xs border border-white/50 w-10 h-10 flex items-center justify-center"
              >
                {fitMode === 'contain' ? 'FIT' : fitMode === 'cover' ? 'CROP' : 'STR'}
              </button>
            </div>
          </div>

          {/* Center Play/Pause */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center space-x-8">
            {isLocked ? (
              <button onClick={() => setIsLocked(false)} className="p-4 bg-white/20 rounded-full text-white backdrop-blur-sm">
                <Lock size={32} />
              </button>
            ) : (
              <>
                <button onClick={onPrev} className="p-3 text-white/80 hover:text-white">
                  <SkipBack size={32} />
                </button>
                <button onClick={togglePlay} className="p-5 bg-primary rounded-full text-white shadow-lg transform hover:scale-105 transition">
                  {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-1" />}
                </button>
                <button onClick={onNext} className="p-3 text-white/80 hover:text-white">
                  <SkipForward size={32} />
                </button>
              </>
            )}
          </div>

          {/* Locked Status */}
          {isLocked && (
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white/50 text-sm bg-black/50 px-3 py-1 rounded-full">
              Screen Locked
            </div>
          )}

          {/* Bottom Bar */}
          {!isLocked && (
            <div className="flex flex-col space-y-2">
              <div className="flex justify-between text-xs text-white/80 px-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              
              <div className="flex justify-between items-center mt-2">
                 <div className="flex items-center space-x-4">
                    <button onClick={() => setIsLocked(true)} className="text-white hover:text-primary">
                      <Unlock size={20} />
                    </button>
                    <div className="flex items-center space-x-2 w-32">
                      <Volume2 size={20} className="text-white" />
                      <div className="h-1 flex-1 bg-gray-600 rounded overflow-hidden">
                        <div className="h-full bg-white" style={{ width: `${volume * 100}%` }} />
                      </div>
                    </div>
                 </div>

                 <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => {
                        const rates: PlaybackSpeed[] = [0.5, 1.0, 1.25, 1.5, 2.0];
                        const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
                        const nextRate = rates[nextIdx];
                        setPlaybackRate(nextRate);
                        if(videoRef.current) videoRef.current.playbackRate = nextRate;
                      }}
                      className="text-white font-bold text-sm"
                    >
                      {playbackRate}x
                    </button>
                 </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;