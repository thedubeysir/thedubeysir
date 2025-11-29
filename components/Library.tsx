import React, { useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { VideoFile } from '../types';
import { PlayCircle, MoreVertical, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';

interface LibraryProps {
  onPlay: (video: VideoFile) => void;
  showVaulted: boolean;
}

const Library: React.FC<LibraryProps> = ({ onPlay, showVaulted }) => {
  const { videos, addVideos, removeVideo, toggleVideoVaultStatus } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter videos based on vault status
  const displayedVideos = videos.filter(v => !!v.isVaulted === showVaulted);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="h-full overflow-y-auto p-4 pb-20">
      
      {/* Empty State / Add Button */}
      {displayedVideos.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
          <PlayCircle size={64} className="mb-4 text-primary opacity-50" />
          <p className="text-lg font-medium">No videos found</p>
          <p className="text-sm mb-6">Import videos from your device</p>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-full font-bold shadow-lg transition-transform active:scale-95"
          >
            Select Videos
          </button>
        </div>
      )}

      {/* Video List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedVideos.map((video) => (
          <div 
            key={video.id} 
            className="group bg-surface hover:bg-white/5 rounded-xl p-3 flex items-center gap-3 transition-colors border border-transparent hover:border-white/10 relative"
          >
            {/* Thumbnail Placeholder */}
            <div 
              onClick={() => onPlay(video)}
              className="w-20 h-20 bg-black/40 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer relative overflow-hidden"
            >
              <PlayCircle className="text-white/80 group-hover:text-primary transition-colors" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 
                onClick={() => onPlay(video)}
                className="font-medium text-white truncate cursor-pointer"
              >
                {video.name}
              </h3>
              <p className="text-xs text-gray-400 mt-1">{formatSize(video.size)} • {video.type.split('/')[1]?.toUpperCase()}</p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => toggleVideoVaultStatus(video.id)}
                className={`p-2 rounded-full hover:bg-white/10 ${video.isVaulted ? 'text-primary' : 'text-gray-400'}`}
                title={video.isVaulted ? "Unlock from Vault" : "Move to Vault"}
              >
                {video.isVaulted ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
              </button>
              <button 
                onClick={() => removeVideo(video.id)}
                className="p-2 rounded-full hover:bg-white/10 text-red-400 hover:text-red-500"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FAB to Add Videos */}
      <button 
        onClick={() => fileInputRef.current?.click()}
        className="fixed bottom-20 right-4 w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-secondary hover:scale-105 transition-all z-20"
      >
        <div className="text-3xl font-light mb-1">+</div>
      </button>

      <input 
        ref={fileInputRef}
        type="file" 
        multiple 
        accept="video/*,.mkv"
        onChange={(e) => {
          if (e.target.files) addVideos(e.target.files);
        }}
      />
    </div>
  );
};

export default Library;
