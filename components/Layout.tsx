import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Folder, Film, Lock, Settings, Sliders, Moon, Sun, Palette } from 'lucide-react';
import { THEMES } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenVault: () => void;
  onOpenEq: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onOpenVault, onOpenEq }) => {
  const { currentTheme, setTheme } = useApp();
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background text-text font-sans">
      {/* Top Bar */}
      <div className="h-16 flex items-center justify-between px-4 bg-surface shadow-md z-10">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
             UP
           </div>
           <h1 className="text-xl font-bold tracking-tight">UltraPlay</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={onOpenEq} className="p-2 rounded-full hover:bg-white/10 text-gray-300">
            <Sliders size={20} />
          </button>
          <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="p-2 rounded-full hover:bg-white/10 text-gray-300">
            <Palette size={20} />
          </button>
        </div>
      </div>

      {/* Theme Selector Dropdown */}
      {showThemeMenu && (
        <div className="absolute top-16 right-4 w-48 bg-surface border border-white/10 rounded-xl shadow-xl z-50 p-2 animate-fade-in">
          <h3 className="text-xs font-semibold text-gray-400 mb-2 px-2 uppercase">Select Theme</h3>
          {THEMES.map(theme => (
            <button
              key={theme.id}
              onClick={() => { setTheme(theme.id); setShowThemeMenu(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 flex items-center gap-2 ${
                currentTheme.id === theme.id ? 'bg-primary/20 text-primary' : 'hover:bg-white/5'
              }`}
            >
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
              {theme.name}
            </button>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden relative">
        {children}
      </div>

      {/* Bottom Nav */}
      <div className="h-16 bg-surface border-t border-white/5 flex items-center justify-around pb-safe">
        <NavButton 
          icon={<Folder size={24} />} 
          label="Folders" 
          isActive={activeTab === 'folders'} 
          onClick={() => setActiveTab('folders')} 
        />
        <NavButton 
          icon={<Film size={24} />} 
          label="Videos" 
          isActive={activeTab === 'videos'} 
          onClick={() => setActiveTab('videos')} 
        />
        <NavButton 
          icon={<Lock size={24} />} 
          label="Vault" 
          isActive={activeTab === 'vault'} 
          onClick={onOpenVault} 
        />
        <NavButton 
          icon={<Settings size={24} />} 
          label="Settings" 
          isActive={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')} 
        />
      </div>
    </div>
  );
};

const NavButton = ({ icon, label, isActive, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
      isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-300'
    }`}
  >
    {icon}
    <span className="text-[10px] mt-1 font-medium">{label}</span>
  </button>
);

export default Layout;
