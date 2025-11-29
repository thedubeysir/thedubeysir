import React, { useEffect, useRef, useState } from 'react';
import { EQ_PRESETS, FREQUENCIES } from '../constants';
import { EqualizerPreset } from '../types';

interface EqualizerProps {
  audioContext: AudioContext;
  sourceNode: MediaElementAudioSourceNode | undefined;
  onClose: () => void;
}

const Equalizer: React.FC<EqualizerProps> = ({ audioContext, sourceNode, onClose }) => {
  const [filters, setFilters] = useState<BiquadFilterNode[]>([]);
  const [currentPreset, setCurrentPreset] = useState<string>('flat');
  const [bands, setBands] = useState<number[]>(new Array(10).fill(0));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    if (!audioContext || !sourceNode) return;

    // Disconnect old connections if any (simple cleanup logic assumed)
    // In a real app, we need robust node graph management. 
    // Here we assume this component mounts once the player is ready.

    const newFilters = FREQUENCIES.map((freq) => {
      const filter = audioContext.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1;
      filter.gain.value = 0;
      return filter;
    });

    // Chain: Source -> F1 -> F2 ... -> F10 -> Analyzer -> Dest
    const analyzer = audioContext.createAnalyser();
    analyzer.fftSize = 256;
    analyzerRef.current = analyzer;

    sourceNode.disconnect();
    let prevNode: AudioNode = sourceNode;
    
    newFilters.forEach((filter) => {
      prevNode.connect(filter);
      prevNode = filter;
    });

    prevNode.connect(analyzer);
    analyzer.connect(audioContext.destination);

    setFilters(newFilters);

    return () => {
      // Cleanup: reconnect source directly to destination to avoid silence
      try {
         sourceNode.disconnect();
         newFilters.forEach(f => f.disconnect());
         analyzer.disconnect();
         sourceNode.connect(audioContext.destination);
      } catch (e) {
        console.error("Cleanup error", e);
      }
    };
  }, [audioContext, sourceNode]);

  // Animation Loop
  useEffect(() => {
    if (!canvasRef.current || !analyzerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyzer = analyzerRef.current;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let animationId: number;

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      analyzer.getByteFrequencyData(dataArray);

      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, 'var(--color-primary)');
        gradient.addColorStop(1, 'var(--color-secondary)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [filters]);

  const applyPreset = (presetId: string) => {
    const preset = EQ_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    
    setCurrentPreset(presetId);
    const newBands = [...preset.gains];
    setBands(newBands);
    
    filters.forEach((filter, i) => {
      if (newBands[i] !== undefined) {
        // Smooth transition
        filter.gain.setTargetAtTime(newBands[i], audioContext.currentTime, 0.1);
      }
    });
  };

  const handleBandChange = (index: number, value: number) => {
    const newBands = [...bands];
    newBands[index] = value;
    setBands(newBands);
    setCurrentPreset('custom');
    
    if (filters[index]) {
      filters[index].gain.value = value;
    }
  };

  return (
    <div className="fixed inset-0 bg-surface z-40 flex flex-col p-6 animate-slide-up text-text">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-primary">Audio Equalizer</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white px-4 py-2">Done</button>
      </div>

      <div className="h-32 w-full bg-black/20 rounded-xl mb-6 overflow-hidden border border-white/5">
        <canvas ref={canvasRef} width={window.innerWidth - 48} height={128} className="w-full h-full" />
      </div>

      <div className="flex overflow-x-auto gap-2 pb-4 mb-4 scrollbar-hide">
        {EQ_PRESETS.map(preset => (
          <button
            key={preset.id}
            onClick={() => applyPreset(preset.id)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
              currentPreset === preset.id 
                ? 'bg-primary text-white' 
                : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            {preset.name}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        {FREQUENCIES.map((freq, i) => (
           <div key={freq} className="flex items-center mb-4">
             <span className="w-12 text-xs text-gray-400">{freq < 1000 ? freq : `${freq/1000}k`}</span>
             <input
               type="range"
               min="-12"
               max="12"
               value={bands[i]}
               onChange={(e) => handleBandChange(i, Number(e.target.value))}
               className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
             />
             <span className="w-8 text-xs text-right text-primary">{bands[i]}dB</span>
           </div>
        ))}
      </div>
    </div>
  );
};

export default Equalizer;
