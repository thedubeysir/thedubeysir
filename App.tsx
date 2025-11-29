import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import Layout from './components/Layout';
import Library from './components/Library';
import VideoPlayer from './components/VideoPlayer';
import Equalizer from './components/Equalizer';
import { VideoFile } from './types';
import { Lock } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('videos');
  const [currentVideo, setCurrentVideo] = useState<VideoFile | null>(null);
  const [showEq, setShowEq] = useState(false);
  const [audioContext] = useState<AudioContext>(() => new (window.AudioContext || (window as any).webkitAudioContext)());
  const [audioSourceNode, setAudioSourceNode] = useState<MediaElementAudioSourceNode>();
  
  const { isVaultLocked, unlockVault, lockVault } = useApp();
  const [vaultInput, setVaultInput] = useState('');
  const [vaultError, setVaultError] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockVault(vaultInput)) {
      setActiveTab('vault');
      setVaultInput('');
      setVaultError(false);
    } else {
      setVaultError(true);
      setVaultInput('');
    }
  };

  const renderContent = () => {
    if (activeTab === 'settings') {
      return (
        <div className="p-6 text-center text-gray-400">
           <h2 className="text-2xl font-bold mb-4 text-white">Settings</h2>
           <p>Version 1.0.0 (Web PWA)</p>
           <div className="mt-8 border-t border-white/10 pt-4">
             <h3 className="text-lg text-white mb-2">About</h3>
             <p className="text-sm">UltraPlay Web Edition. Supports local video playback, EQ, and Private Vault.</p>
           </div>
        </div>
      );
    }

    if (activeTab === 'vault') {
      if (isVaultLocked) {
        return (
          <div className="h-full flex flex-col items-center justify-center p-6 animate-fade-in">
             <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-6 shadow-xl">
               <Lock size={40} className="text-primary" />
             </div>
             <h2 className="text-2xl font-bold text-primary mb-2">Private Vault</h2>
             <p className="text-gray-400 mb-8 text-center text-sm">Enter your PIN to access hidden videos.<br/>(Set a PIN if it's your first time)</p>
             
             <form onSubmit={handleUnlock} className="flex flex-col gap-4 w-full max-w-xs">
               <input
                 type="password"
                 maxLength={4}
                 placeholder="Enter 4-digit PIN"
                 className={`bg-surface border-2 ${vaultError ? 'border-red-500' : 'border-white/10 focus:border-primary'} rounded-xl px-4 py-3 text-center text-2xl tracking-widest outline-none transition-colors`}
                 value={vaultInput}
                 onChange={(e) => setVaultInput(e.target.value.replace(/\D/g,''))}
               />
               <button type="submit" className="bg-primary text-white py-3 rounded-xl font-bold hover:bg-secondary transition-colors">
                 UNLOCK
               </button>
             </form>
          </div>
        );
      }
      return (
        <div className="h-full flex flex-col">
          <div className="p-4 bg-red-900/20 border-b border-red-500/20 flex justify-between items-center">
            <span className="text-red-400 font-bold flex items-center gap-2"><Lock size={16}/> Vault Unlocked</span>
            <button onClick={lockVault} className="text-xs bg-red-500/20 text-red-300 px-3 py-1 rounded-full hover:bg-red-500/30">LOCK</button>
          </div>
          <Library onPlay={setCurrentVideo} showVaulted={true} />
        </div>
      );
    }

    // Default: Videos or Folders (Folders view simplified to same library for PWA restrictions)
    return <Library onPlay={setCurrentVideo} showVaulted={false} />;
  };

  return (
    <>
      {currentVideo ? (
        <VideoPlayer 
          video={currentVideo} 
          onClose={() => setCurrentVideo(null)} 
          audioContext={audioContext}
          audioSourceNode={audioSourceNode}
          setAudioSourceNode={setAudioSourceNode}
        />
      ) : (
        <Layout 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          onOpenVault={() => setActiveTab('vault')}
          onOpenEq={() => setShowEq(true)}
        >
          {renderContent()}
        </Layout>
      )}

      {showEq && (
        <Equalizer 
          audioContext={audioContext}
          sourceNode={audioSourceNode}
          onClose={() => setShowEq(false)}
        />
      )}
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
