import React, { createContext, useContext, useState, useEffect } from 'react';
import { VideoFile, AppTheme } from '../types';
import { THEMES } from '../constants';

interface AppContextProps {
  videos: VideoFile[];
  addVideos: (files: FileList) => void;
  removeVideo: (id: string) => void;
  currentTheme: AppTheme;
  setTheme: (themeId: string) => void;
  isVaultLocked: boolean;
  unlockVault: (pin: string) => boolean;
  vaultPin: string | null;
  setVaultPin: (pin: string) => void;
  toggleVideoVaultStatus: (id: string) => void;
  lockVault: () => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [currentTheme, setCurrentTheme] = useState<AppTheme>(THEMES[0]);
  const [vaultPin, setVaultPinState] = useState<string | null>(null);
  const [isVaultLocked, setIsVaultLocked] = useState(true);

  // Apply theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', currentTheme.colors.primary);
    root.style.setProperty('--color-secondary', currentTheme.colors.secondary);
    root.style.setProperty('--color-surface', currentTheme.colors.surface);
    root.style.setProperty('--color-background', currentTheme.colors.background);
    root.style.setProperty('--color-text', currentTheme.colors.text);
  }, [currentTheme]);

  const addVideos = (files: FileList) => {
    const newVideos: VideoFile[] = Array.from(files).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      url: URL.createObjectURL(file),
      size: file.size,
      type: file.type,
      isVaulted: false,
    }));
    setVideos((prev) => [...prev, ...newVideos]);
  };

  const removeVideo = (id: string) => {
    setVideos(prev => prev.filter(v => v.id !== id));
  }

  const setTheme = (themeId: string) => {
    const theme = THEMES.find((t) => t.id === themeId);
    if (theme) setCurrentTheme(theme);
  };

  const unlockVault = (pin: string) => {
    if (vaultPin === null) {
      // First time setup
      setVaultPinState(pin);
      setIsVaultLocked(false);
      return true;
    }
    if (pin === vaultPin) {
      setIsVaultLocked(false);
      return true;
    }
    return false;
  };

  const lockVault = () => setIsVaultLocked(true);

  const toggleVideoVaultStatus = (id: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, isVaulted: !v.isVaulted } : v))
    );
  };

  return (
    <AppContext.Provider
      value={{
        videos,
        addVideos,
        removeVideo,
        currentTheme,
        setTheme,
        isVaultLocked,
        unlockVault,
        vaultPin,
        setVaultPin: setVaultPinState,
        toggleVideoVaultStatus,
        lockVault,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
