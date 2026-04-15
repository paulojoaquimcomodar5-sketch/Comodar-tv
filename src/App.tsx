/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { 
  Tv, 
  Trophy, 
  Search, 
  Play, 
  Heart, 
  Share2, 
  Menu,
  X,
  ChevronRight,
  MonitorPlay,
  Globe,
  Newspaper,
  Loader2,
  Star,
  Clock,
  Info,
  Mic,
  Bell,
  BellOff,
  RotateCcw,
  RotateCw,
  Pause,
  Settings,
  ClosedCaption,
  Sliders,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CHANNELS } from './constants';
import { Channel, Category, Episode } from './types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const Player = ReactPlayer as any;

export default function App() {
  const [selectedChannel, setSelectedChannel] = useState<Channel>(CHANNELS[0]);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('Português');
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [selectedSubtitle, setSelectedSubtitle] = useState<string | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<string>('Auto');
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('comodar_notifications') === 'true';
  });
  const [activeCategory, setActiveCategory] = useState<Category | 'Todos' | 'Favoritos'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const lastPlayToggle = useRef(0);

  const [defaultLanguage, setDefaultLanguage] = useState<string>(() => {
    return localStorage.getItem('comodar_default_lang') || 'Português';
  });

  useEffect(() => {
    localStorage.setItem('comodar_default_lang', defaultLanguage);
    
    // Update current channel language if it supports the new default
    if (selectedChannel.languages?.includes(defaultLanguage)) {
      setSelectedLanguage(defaultLanguage);
    }
  }, [defaultLanguage, selectedChannel]);

  const togglePlay = () => {
    const now = Date.now();
    if (now - lastPlayToggle.current < 400) return;
    lastPlayToggle.current = now;
    setIsPlaying(prev => !prev);
  };

  const safePlay = () => {
    const now = Date.now();
    if (now - lastPlayToggle.current < 400) return;
    lastPlayToggle.current = now;
    setIsPlaying(true);
  };

  const [favorites, setFavorites] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('comodar_favorites');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  useEffect(() => {
    localStorage.setItem('comodar_favorites', JSON.stringify(Array.from(favorites)));
  }, [favorites]);
  const [watchingProgress, setWatchingProgress] = useState<Record<string, {
    channelId: string;
    episodeId: string;
    playedSeconds: number;
    playedFraction: number;
    lastUpdated: number;
  }>>(() => {
    const saved = localStorage.getItem('comodar_progress');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('comodar_progress', JSON.stringify(watchingProgress));
  }, [watchingProgress]);
  
  const playerRef = useRef<any>(null);
  const [ratings, setRatings] = useState<Record<string, number[]>>(() => {
    const saved = localStorage.getItem('comodar_ratings');
    if (saved) return JSON.parse(saved);
    
    const initial: Record<string, number[]> = {};
    CHANNELS.forEach(c => {
      // Seed with some initial random ratings for visual effect
      initial[c.id] = [4, 5, 4, 5, 3].map(v => v + (Math.random() > 0.5 ? 0 : -1));
    });
    return initial;
  });

  useEffect(() => {
    localStorage.setItem('comodar_ratings', JSON.stringify(ratings));
  }, [ratings]);

  useEffect(() => {
    localStorage.setItem('comodar_notifications', notificationsEnabled.toString());
  }, [notificationsEnabled]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      console.error('Este navegador não suporta notificações.');
      return;
    }

    if (Notification.permission === 'granted') {
      setNotificationsEnabled(!notificationsEnabled);
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationsEnabled(true);
      // Register service worker if needed
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(err => console.error('SW registration failed:', err));
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  const sendLiveNotification = (channel: Channel) => {
    if (notificationsEnabled && Notification.permission === 'granted') {
      const notification = new Notification(`COMODAR TV: ${channel.name} está AO VIVO!`, {
        body: `Começou agora: ${channel.description}`,
        icon: channel.thumbnail,
        tag: `live-${channel.id}`
      });

      notification.onclick = () => {
        window.focus();
        handleChannelSelect(channel);
        notification.close();
      };
    }
  };

  // Simulate live events for favorites (for demo purposes as we don't have a real backend)
  useEffect(() => {
    if (!notificationsEnabled) return;

    const interval = setInterval(() => {
      // Pick a random favorite channel that isn't currently live in our static data
      // and "simulate" it going live. 
      const favoriteList = CHANNELS.filter(c => favorites.has(c.id));
      if (favoriteList.length > 0) {
        const randomChannel = favoriteList[Math.floor(Math.random() * favoriteList.length)];
        // Only notify if it's not the currently selected one to avoid annoyance
        if (randomChannel.id !== selectedChannel.id) {
          sendLiveNotification(randomChannel);
        }
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [notificationsEnabled, favorites, selectedChannel.id]);

  const getAverageRating = (channelId: string) => {
    const channelRatings = ratings[channelId] || [];
    if (channelRatings.length === 0) return 0;
    return channelRatings.reduce((a, b) => a + b, 0) / channelRatings.length;
  };

  const handleRate = (channelId: string, rating: number) => {
    setRatings(prev => ({
      ...prev,
      [channelId]: [...(prev[channelId] || []), rating]
    }));
  };
  
  // Infinite Scroll State
  const [displayCount, setDisplayCount] = useState(8);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const filteredChannels = useMemo(() => {
    return CHANNELS.filter(channel => {
      const matchesCategory = 
        activeCategory === 'Todos' || 
        (activeCategory === 'Favoritos' ? favorites.has(channel.id) : channel.category === activeCategory);
      const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, favorites]);

  const recommendedChannels = useMemo(() => {
    const base = CHANNELS.filter(c => c.id !== selectedChannel.id);
    // Create a larger virtual list for infinite scroll simulation
    const virtualList = [];
    for (let i = 0; i < 10; i++) {
      virtualList.push(...base.map(c => ({ ...c, instanceId: `${c.id}-${i}` })));
    }
    return virtualList;
  }, [selectedChannel.id]);

  const visibleRecommended = useMemo(() => {
    return recommendedChannels.slice(0, displayCount);
  }, [recommendedChannels, displayCount]);

  useEffect(() => {
    const availableLangs = selectedChannel.languages || ['Português'];
    if (!availableLangs.includes(selectedLanguage)) {
      setSelectedLanguage('Português');
    }
  }, [selectedChannel, selectedLanguage]);

  const handleChannelSelect = (channel: Channel) => {
    const now = Date.now();
    if (now - lastPlayToggle.current < 400) return;
    lastPlayToggle.current = now;
    
    setSelectedChannel(channel);
    setSelectedEpisode(null);
    setIsPlaying(true);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
    // Reset display count when changing channel to keep it clean
    setDisplayCount(8);

    // Apply default language if supported by the channel
    if (channel.languages?.includes(defaultLanguage)) {
      setSelectedLanguage(defaultLanguage);
    }

    // CC state management
    setCaptionsEnabled(false);
    setSelectedSubtitle(channel.subtitles?.[0]?.label || null);

    // Quality state management
    setSelectedQuality('Auto');
  };

  const handleEpisodeSelect = (episode: Episode) => {
    const now = Date.now();
    if (now - lastPlayToggle.current < 400) return;
    lastPlayToggle.current = now;

    setSelectedEpisode(episode);
    setIsPlaying(true);
  };

  const handlePlayerReady = (player: any) => {
    if (selectedEpisode) {
      const progressKey = `${selectedChannel.id}-${selectedEpisode.id}`;
      const savedProgress = watchingProgress[progressKey];
      if (savedProgress) {
        player.seekTo(savedProgress.playedSeconds);
      }
    }
  };

  const handleSeek = (seconds: number) => {
    if (playerRef.current) {
      const currentTime = playerRef.current.getCurrentTime();
      playerRef.current.seekTo(currentTime + seconds);
    }
  };

  const handleProgress = (state: { playedSeconds: number; playedFraction: number }) => {
    if (!selectedEpisode) return;
    
    // Only track if played more than 5 seconds and less than 95%
    if (state.playedSeconds > 5 && state.playedFraction < 0.95) {
      const progressKey = `${selectedChannel.id}-${selectedEpisode.id}`;
      setWatchingProgress(prev => ({
        ...prev,
        [progressKey]: {
          channelId: selectedChannel.id,
          episodeId: selectedEpisode.id,
          playedSeconds: state.playedSeconds,
          playedFraction: state.playedFraction,
          lastUpdated: Date.now()
        }
      }));
    } else if (state.playedFraction >= 0.95) {
      // Remove if finished
      const progressKey = `${selectedChannel.id}-${selectedEpisode.id}`;
      setWatchingProgress(prev => {
        const next = { ...prev };
        delete next[progressKey];
        return next;
      });
    }
  };

  const continueWatchingList = useMemo(() => {
    return Object.values(watchingProgress)
      .sort((a, b) => b.lastUpdated - a.lastUpdated)
      .map(p => {
        const channel = CHANNELS.find(c => c.id === p.channelId);
        const episode = channel?.episodes?.find(e => e.id === p.episodeId);
        if (!channel || !episode) return null;
        return { channel, episode, progress: p };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [watchingProgress]);

  const toggleFavorite = (channelId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(channelId)) {
        newFavorites.delete(channelId);
      } else {
        newFavorites.add(channelId);
      }
      return newFavorites;
    });
  };

  // Intersection Observer for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [isLoadingMore]);

  const loadMore = () => {
    if (displayCount >= recommendedChannels.length) return;
    
    setIsLoadingMore(true);
    // Simulate network delay
    setTimeout(() => {
      setDisplayCount(prev => prev + 4);
      setIsLoadingMore(false);
    }, 800);
  };

  const categories: (Category | 'Todos' | 'Favoritos')[] = ['Todos', 'Favoritos', 'Moçambique', 'Desporto', 'Notícias', 'Entretenimento'];

  return (
    <div className="flex h-screen bg-[#050608] overflow-hidden selection:bg-primary/30 relative">
      <div className="glow" />
      
      {/* Sidebar / Drawer on Mobile */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside 
        initial={false}
        animate={{ 
          width: isSidebarOpen ? 280 : 0, 
          opacity: isSidebarOpen ? 1 : 0,
          x: isSidebarOpen ? 0 : -20
        }}
        className={cn(
          "h-full border-r border-slate-200 bg-white z-[70] overflow-hidden flex flex-col relative shadow-xl lg:shadow-none",
          "fixed lg:relative"
        )}
      >
        <div className="p-8 lg:p-10 flex flex-col gap-8 lg:gap-10">
          <div className="flex items-center justify-between">
            <h1 className="font-display font-black text-xl lg:text-2xl tracking-[3px] bg-gradient-to-b from-primary to-primary-dark bg-clip-text text-transparent">COMODAR TV</h1>
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-primary transition-colors">
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
              <input 
                type="text" 
                placeholder="Pesquisar..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-10 pr-4 text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <nav className="space-y-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    if (window.innerWidth < 1024) setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 text-sm transition-all relative py-1 uppercase tracking-[1px]",
                    activeCategory === cat ? "text-primary font-black" : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  {activeCategory === cat && (
                    <motion.div 
                      layoutId="active-indicator"
                      className="absolute -left-8 w-2 h-7 bg-gradient-to-b from-primary to-primary-dark rounded-r-full shadow-md"
                    />
                  )}
                  {cat === 'Todos' && <MonitorPlay className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat === 'Favoritos' && <Heart className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat === 'Moçambique' && <Globe className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat === 'Desporto' && <Trophy className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat === 'Notícias' && <Newspaper className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat === 'Entretenimento' && <Tv className={cn("w-4 h-4", activeCategory === cat && "text-primary")} />}
                  {cat}
                </button>
              ))}
            </nav>
            
            <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
              <Button 
                variant="ghost" 
                onClick={() => setShowSettings(true)}
                className="w-full justify-start gap-3 text-[10px] font-black uppercase tracking-widest h-10 rounded-xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all"
              >
                <Settings className="w-4 h-4" />
                Definições
              </Button>
              <div className="flex items-center gap-2 px-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Servidor Online</span>
              </div>
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-3">
                <p className="text-[10px] text-primary font-black uppercase tracking-wider leading-tight">
                  100% Gratuito. Sem assinaturas. Basta ligar os dados e assistir!
                </p>
              </div>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 px-6">
          <div className="space-y-4 pb-10">
            <Separator className="bg-slate-100" />
            <div className="grid gap-2">
              {filteredChannels.length > 0 ? (
                filteredChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => handleChannelSelect(channel)}
                    className={cn(
                      "group flex items-center gap-3 p-2 rounded-xl transition-all text-left border",
                      selectedChannel.id === channel.id 
                        ? "bg-primary/5 border-primary/20 text-primary shadow-sm" 
                        : "hover:bg-slate-50 border-transparent text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <div className={cn(
                      "relative w-12 h-8 rounded-lg overflow-hidden flex-shrink-0 border transition-colors",
                      selectedChannel.id === channel.id ? "border-primary" : "border-slate-200 group-hover:border-slate-300"
                    )}>
                      <img 
                        src={channel.thumbnail} 
                        alt={channel.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{channel.name}</p>
                    </div>
                    {favorites.has(channel.id) && (
                      <Heart className="w-3 h-3 text-primary fill-current" />
                    )}
                  </button>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
                  <Heart className="w-8 h-8 text-slate-200" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                    {activeCategory === 'Favoritos' ? 'Nenhum favorito' : 'Nenhum canal encontrado'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </motion.aside>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="p-6 lg:p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Settings className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-widest text-slate-900">Definições</h2>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)} className="rounded-full hover:bg-slate-100">
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Language Preference */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-[2px] text-slate-400">Idioma de Narração Padrão</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {['Português', 'Chichewa', 'Inglês', 'Espanhol', 'Francês'].map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setDefaultLanguage(lang)}
                          className={cn(
                            "px-4 py-3 rounded-xl text-xs font-bold transition-all border text-left",
                            defaultLanguage === lang 
                              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:border-primary/40"
                          )}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium">
                      A aplicação tentará usar este idioma automaticamente sempre que o canal o suportar.
                    </p>
                  </div>

                  {/* Notification Settings */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-[2px] text-slate-400">Notificações</h3>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                      <div className="space-y-1">
                        <p className="text-xs font-black uppercase tracking-wider text-slate-900">Alertas de Transmissão</p>
                        <p className="text-[9px] text-slate-400 font-medium">Receber avisos quando favoritos estiverem ao vivo.</p>
                      </div>
                      <button 
                        onClick={requestNotificationPermission}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          notificationsEnabled ? "bg-primary" : "bg-slate-300"
                        )}
                      >
                        <motion.div 
                          animate={{ x: notificationsEnabled ? 26 : 2 }}
                          className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={() => setShowSettings(false)}
                  className="w-full bg-slate-900 text-white hover:bg-slate-800 font-black uppercase tracking-[2px] py-6 rounded-2xl"
                >
                  Guardar Alterações
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10 p-4 lg:p-10 gap-6 lg:gap-8 overflow-y-auto">
        <div className="flex items-center justify-between lg:hidden mb-2">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={() => setIsSidebarOpen(true)} 
            className="rounded-xl bg-white border border-slate-200 shadow-sm"
          >
            <Menu className="w-5 h-5 text-primary" />
          </Button>
          <div className="flex flex-col items-center">
            <h1 className="font-display font-black text-lg tracking-[2px] bg-gradient-to-b from-primary to-primary-dark bg-clip-text text-transparent">COMODAR TV</h1>
            <span className="text-[8px] text-primary font-black tracking-widest uppercase">100% Gratuito</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-dark border-2 border-primary/20 shadow-md" />
        </div>

        {!isSidebarOpen && (
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={() => setIsSidebarOpen(true)} 
            className="hidden lg:flex fixed top-10 left-10 z-50 rounded-xl bg-white border border-slate-200 shadow-lg hover:bg-slate-50"
          >
            <Menu className="w-5 h-5 text-primary" />
          </Button>
        )}

        {/* Active Channel View with Transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedChannel.id}-${selectedEpisode?.id || 'live'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col gap-6 lg:gap-8"
          >
            {/* Hero Section */}
            <header className="relative h-[200px] lg:h-[300px] w-full rounded-[15px] lg:rounded-[20px] overflow-hidden border border-slate-200 shadow-xl flex items-center p-6 lg:p-10 group bg-white">
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent z-10" />
              <img 
                src={selectedChannel.thumbnail} 
                alt="Hero" 
                className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              
              <div className="relative z-20 max-w-2xl space-y-3 lg:space-y-4">
                <div className="flex items-center gap-2">
                  <Badge className="bg-[#e91e63] hover:bg-[#e91e63] border-none rounded-sm px-2 py-0.5 text-[9px] lg:text-[10px] font-black text-white">
                    {selectedEpisode ? 'EPISÓDIO' : 'LIVE'}
                  </Badge>
                  <Badge className="bg-primary text-white border-none rounded-sm px-2 py-0.5 text-[9px] lg:text-[10px] font-black shadow-md">GRATUITO</Badge>
                  <p className="text-primary font-black text-xs tracking-[2px] uppercase">{selectedChannel.category}</p>
                  <div className="flex items-center gap-1 ml-2">
                    <Star className="w-3 h-3 text-primary fill-current" />
                    <span className="text-xs font-bold text-slate-900">{getAverageRating(selectedChannel.id).toFixed(1)}</span>
                  </div>
                </div>
                <h2 className="text-2xl lg:text-5xl font-display font-black uppercase tracking-tight leading-none text-slate-900">
                  {selectedEpisode ? selectedEpisode.title : selectedChannel.name}
                </h2>
                <p className="text-slate-600 text-sm lg:text-lg line-clamp-2 hidden sm:block">
                  {selectedEpisode ? selectedEpisode.description : selectedChannel.description}
                  <button 
                    onClick={() => document.getElementById('channel-info')?.scrollIntoView({ behavior: 'smooth' })}
                    className="ml-2 text-primary font-black text-[10px] uppercase tracking-widest hover:underline"
                  >
                    Ver Detalhes
                  </button>
                </p>
                <div className="flex items-center gap-3 lg:gap-4 pt-2 lg:pt-4">
                  <Button 
                    onClick={safePlay}
                    className="bg-gradient-to-b from-primary to-primary-dark text-white hover:brightness-110 font-black px-4 lg:px-8 py-4 lg:py-6 rounded-lg text-xs lg:text-sm shadow-lg border border-primary/20 uppercase tracking-[1px]"
                  >
                    Assistir Agora
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => toggleFavorite(selectedChannel.id)}
                    className={cn(
                      "p-2 transition-colors hover:bg-slate-100",
                      favorites.has(selectedChannel.id) ? "text-primary" : "text-slate-400 hover:text-primary"
                    )}
                  >
                    <Heart className={cn("w-5 h-5", favorites.has(selectedChannel.id) && "fill-current")} />
                  </Button>
                  <Button variant="ghost" className="text-slate-400 hover:text-primary hover:bg-slate-100 p-2 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </Button>
                  {(selectedEpisode?.downloadUrl || selectedChannel.downloadUrl) && (
                    <Button 
                      variant="ghost" 
                      onClick={() => window.open(selectedEpisode?.downloadUrl || selectedChannel.downloadUrl, '_blank')}
                      className="text-slate-400 hover:text-primary hover:bg-slate-100 p-2 transition-colors"
                      title="Baixar Vídeo"
                    >
                      <Download className="w-5 h-5" />
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      const infoSection = document.getElementById('channel-info');
                      infoSection?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-white/60 hover:text-primary hover:bg-white/5 p-2 transition-colors flex items-center gap-2"
                  >
                    <Info className="w-5 h-5" />
                    <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest">Detalhes</span>
                  </Button>
                </div>
              </div>
            </header>

            {/* Video Player */}
            <div className="aspect-video w-full rounded-[15px] lg:rounded-[20px] overflow-hidden border-2 border-primary/20 bg-black shadow-2xl shadow-primary/5 relative group/player">
              <Player
                ref={playerRef}
                url={selectedEpisode ? selectedEpisode.url : selectedChannel.url}
                width="100%"
                height="100%"
                playing={isPlaying}
                controls
                light={false}
                className="react-player"
                onProgress={handleProgress}
                onReady={handlePlayerReady}
              />
              
              {/* Custom Controls Overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-12 opacity-0 group-hover/player:opacity-100 transition-opacity z-30 pointer-events-none">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleSeek(-10); }}
                  className="p-4 bg-black/40 backdrop-blur-md rounded-full text-white hover:text-primary hover:bg-black/60 transition-all pointer-events-auto group/btn"
                >
                  <RotateCcw className="w-8 h-8 group-active/btn:scale-90 transition-transform" />
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest">-10s</span>
                </button>
                
                <button 
                  onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                  className="p-6 bg-primary/90 rounded-full text-white hover:bg-primary transition-all pointer-events-auto shadow-lg shadow-primary/20"
                >
                  {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current" />}
                </button>

                <button 
                  onClick={(e) => { e.stopPropagation(); handleSeek(10); }}
                  className="p-4 bg-black/40 backdrop-blur-md rounded-full text-white hover:text-primary hover:bg-black/60 transition-all pointer-events-auto group/btn"
                >
                  <RotateCw className="w-8 h-8 group-active/btn:scale-90 transition-transform" />
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest">+10s</span>
                </button>
              </div>
              
              {/* Narration & CC Indicators */}
              <div className="absolute top-4 right-4 z-30 flex flex-col items-end gap-2">
                <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <Mic className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-black text-white uppercase tracking-wider">{selectedLanguage}</span>
                </div>
                {captionsEnabled && selectedSubtitle && (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 bg-primary/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary/20"
                  >
                    <ClosedCaption className="w-3 h-3 text-white" />
                    <span className="text-[10px] font-black text-white uppercase tracking-wider">CC: {selectedSubtitle}</span>
                  </motion.div>
                )}
                <motion.div 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10"
                >
                  <Sliders className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-black text-white uppercase tracking-wider">{selectedQuality}</span>
                </motion.div>
              </div>
              
              {!isPlaying && (
                <div 
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center cursor-pointer z-20 border-2 border-primary/40 shadow-[inset_0_0_50px_rgba(255,215,0,0.1)]"
                  onClick={safePlay}
                >
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-20 h-20 bg-gradient-to-b from-primary to-[#B8860B] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,215,0,0.5)] group-hover:scale-110 transition-transform border-4 border-black/20"
                  >
                    <Play className="w-10 h-10 text-black fill-current ml-1" />
                  </motion.div>
                  <p className="mt-6 font-display font-black text-primary tracking-[4px] uppercase text-sm drop-shadow-[0_0_15px_rgba(255,215,0,0.8)]">Clique para Iniciar</p>
                </div>
              )}
            </div>

            {/* Channel Info Section */}
            <section id="channel-info" className="bg-white/5 border border-white/10 rounded-[15px] lg:rounded-[20px] p-6 lg:p-8 space-y-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-32 -mt-32" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-[#B8860B] flex items-center justify-center text-black font-black text-xl shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                      {selectedChannel.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl lg:text-2xl font-display font-black uppercase tracking-tight">Sobre {selectedChannel.name}</h3>
                      <p className="text-primary font-black text-[10px] uppercase tracking-[3px]">{selectedChannel.category}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/5">
                  <div className="text-center px-4 border-r border-white/10">
                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Avaliação</p>
                    <div className="flex items-center gap-1 justify-center">
                      <Star className="w-4 h-4 text-primary fill-current" />
                      <span className="text-lg font-black text-white">{getAverageRating(selectedChannel.id).toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="text-center px-4">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Votos</p>
                    <p className="text-lg font-black text-slate-900">{ratings[selectedChannel.id]?.length || 0}</p>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8 relative z-10">
                <div className="lg:col-span-2 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                      <Mic className="w-4 h-4" />
                      <h4 className="text-xs font-black uppercase tracking-widest">Narração de Áudio</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['Português', 'Chichewa', 'Inglês', 'Espanhol', 'Francês'].map((lang) => {
                        const isAvailable = (selectedChannel.languages || ['Português']).includes(lang);
                        return (
                          <Button
                            key={lang}
                            disabled={!isAvailable}
                            onClick={() => setSelectedLanguage(lang)}
                            variant={selectedLanguage === lang ? "default" : "outline"}
                            className={cn(
                              "text-[10px] font-black uppercase tracking-wider h-9 px-4 rounded-lg transition-all",
                              selectedLanguage === lang 
                                ? "bg-primary text-white shadow-md scale-105" 
                                : "border-slate-200 text-slate-500 hover:border-primary/50 hover:text-primary",
                              !isAvailable && "opacity-30 grayscale cursor-not-allowed"
                            )}
                          >
                            {lang}
                            {selectedLanguage === lang && <div className="ml-2 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                          </Button>
                        );
                      })}
                    </div>
                    {! (selectedChannel.languages || ['Português']).includes(selectedLanguage) && (
                      <p className="text-[9px] text-red-500 font-bold uppercase animate-pulse">
                        * Idioma selecionado não disponível para este canal. Revertendo para Português...
                      </p>
                    )}
                  </div>

                  {/* Closed Captions Section */}
                  <div className="space-y-4 pt-6 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-primary">
                        <ClosedCaption className="w-4 h-4" />
                        <h4 className="text-xs font-black uppercase tracking-widest">Legendas (CC)</h4>
                      </div>
                      <button 
                        onClick={() => setCaptionsEnabled(!captionsEnabled)}
                        className={cn(
                          "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full transition-all",
                          captionsEnabled ? "bg-primary text-white" : "bg-white/10 text-white/40 hover:bg-white/20"
                        )}
                      >
                        {captionsEnabled ? 'Ativadas' : 'Desativadas'}
                      </button>
                    </div>
                    
                    {captionsEnabled && (
                      <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
                        {(selectedChannel.subtitles || []).length > 0 ? (
                          selectedChannel.subtitles?.map((track) => (
                            <Button
                              key={track.srcLang}
                              onClick={() => setSelectedSubtitle(track.label)}
                              variant={selectedSubtitle === track.label ? "default" : "outline"}
                              className={cn(
                                "text-[10px] font-black uppercase tracking-wider h-8 px-4 rounded-lg transition-all",
                                selectedSubtitle === track.label 
                                  ? "bg-primary text-white shadow-md" 
                                  : "border-white/10 text-white/60 hover:border-primary/50 hover:text-primary"
                              )}
                            >
                              {track.label}
                            </Button>
                          ))
                        ) : (
                          <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest italic">
                            Nenhuma legenda disponível para este canal.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                      <Info className="w-4 h-4" />
                      <h4 className="text-xs font-black uppercase tracking-widest">Descrição Detalhada</h4>
                    </div>
                    <p className="text-slate-600 text-sm lg:text-base leading-relaxed font-medium">
                      {selectedChannel.description}
                      {selectedEpisode && (
                        <span className="block mt-4 pt-4 border-t border-slate-100 text-slate-800 italic">
                          <span className="text-primary font-black not-italic mr-2">A ASSISTIR:</span>
                          {selectedEpisode.description}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary">
                    <Globe className="w-4 h-4" />
                    <h4 className="text-xs font-black uppercase tracking-widest">Informações Adicionais</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-primary mb-2">
                        <Sliders className="w-3 h-3" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Qualidade de Transmissão</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(selectedChannel.qualities || ['Auto', '720p', '480p']).map((q) => (
                          <button
                            key={q}
                            onClick={() => setSelectedQuality(q)}
                            className={cn(
                              "px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border",
                              selectedQuality === q 
                                ? "bg-primary border-primary text-white shadow-sm" 
                                : "bg-slate-50 border-slate-200 text-slate-500 hover:border-primary/40"
                            )}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 mt-4">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Resolução Atual</span>
                      <span className="text-[10px] text-primary font-black uppercase">{selectedQuality === 'Auto' ? '1080p (Auto)' : selectedQuality}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Idiomas / Narração</span>
                      <div className="flex flex-wrap justify-end gap-1 max-w-[150px]">
                        {(selectedChannel.languages || ['Português']).map((lang) => (
                          <span key={lang} className="text-[8px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-black uppercase">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Região</span>
                      <span className="text-[10px] text-slate-900 font-black uppercase">Moçambique / Global</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </motion.div>
        </AnimatePresence>

        {/* Continue Watching Section */}
        {continueWatchingList.length > 0 && (
          <section className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between border-l-4 border-primary pl-4 bg-gradient-to-r from-primary/5 to-transparent py-1">
              <h3 className="text-lg lg:text-xl font-black tracking-tight uppercase text-slate-900">Continuar a Assistir</h3>
              <Clock className="w-4 h-4 text-primary animate-pulse" />
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {continueWatchingList.map(({ channel, episode, progress }) => (
                <Card 
                  key={`${channel.id}-${episode.id}`}
                  onClick={() => {
                    setSelectedChannel(channel);
                    setSelectedEpisode(episode);
                    safePlay();
                  }}
                  className="bg-white border-slate-200 hover:bg-slate-50 transition-all cursor-pointer group rounded-xl overflow-hidden min-w-[240px] lg:min-w-[300px] relative flex-shrink-0 shadow-sm"
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-video overflow-hidden">
                      <img 
                        src={episode.thumbnail} 
                        alt={episode.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-8 h-8 text-white fill-current" />
                      </div>
                      {/* Progress Bar */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-200">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${progress.playedFraction * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-[10px] text-primary font-black uppercase tracking-wider mb-1">{channel.name}</p>
                      <h4 className="text-xs lg:text-sm font-bold truncate text-slate-900">{episode.title}</h4>
                      <p className="text-[9px] text-slate-400 mt-1">Restam aprox. {Math.round((1 - progress.playedFraction) * 45)} min</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Episodes Section */}
        {selectedChannel.episodes && selectedChannel.episodes.length > 0 && (
          <section className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between border-l-4 border-primary pl-4 bg-gradient-to-r from-primary/5 to-transparent py-1">
              <h3 className="text-lg lg:text-xl font-black tracking-tight uppercase">Episódios Disponíveis</h3>
              <span className="text-[10px] lg:text-xs text-primary font-black uppercase tracking-[3px] drop-shadow-[0_0_8px_rgba(255,215,0,0.4)]">
                {selectedChannel.episodes.length} Episódios
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedChannel.episodes.map((episode) => (
                <Card 
                  key={episode.id} 
                  onClick={() => handleEpisodeSelect(episode)}
                  className={cn(
                    "bg-white/5 border-white/10 hover:bg-white/10 transition-all cursor-pointer group rounded-xl overflow-hidden relative",
                    selectedEpisode?.id === episode.id && "border-primary shadow-[0_0_20px_rgba(255,215,0,0.2)]"
                  )}
                >
                  <CardContent className="p-0 flex gap-4">
                    <div className="relative w-32 aspect-video overflow-hidden flex-shrink-0">
                      <img 
                        src={episode.thumbnail} 
                        alt={episode.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-1 right-1 bg-black/80 text-[8px] px-1 rounded text-white font-bold">
                        {episode.duration}
                      </div>
                      <div className={cn(
                        "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity",
                        selectedEpisode?.id === episode.id && "opacity-100"
                      )}>
                        <Play className="w-6 h-6 text-primary fill-current" />
                      </div>
                    </div>
                    <div className="flex-1 p-3 min-w-0 flex flex-col justify-center">
                      <h4 className={cn(
                        "text-xs lg:text-sm font-bold truncate transition-colors",
                        selectedEpisode?.id === episode.id ? "text-primary" : "text-white group-hover:text-primary/80"
                      )}>
                        {episode.title}
                      </h4>
                      <p className="text-[10px] text-white/40 line-clamp-2 mt-1">
                        {episode.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Content Sections */}
        <section className="space-y-4 lg:space-y-6">
          <div className="flex items-center justify-between border-l-4 border-primary pl-4 bg-gradient-to-r from-primary/5 to-transparent py-1">
            <h3 className="text-lg lg:text-xl font-black tracking-tight uppercase text-slate-900">Canais Recomendados</h3>
            <button className="text-[10px] lg:text-xs text-primary font-black hover:text-slate-900 transition-colors uppercase tracking-[3px]">Ver todos</button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
            <AnimatePresence mode="popLayout">
              {visibleRecommended.map((channel) => (
                <motion.div
                  key={(channel as any).instanceId || channel.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card 
                    onClick={() => handleChannelSelect(channel)}
                    className={cn(
                      "bg-white border-slate-200 hover:bg-slate-50 transition-all cursor-pointer group rounded-xl lg:rounded-2xl overflow-hidden relative h-full shadow-sm hover:shadow-md",
                      selectedChannel.id === channel.id && "border-primary ring-1 ring-primary/20"
                    )}
                  >
                    <CardContent className="p-0">
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={channel.thumbnail} 
                          alt={channel.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Hover Overlay */}
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          whileHover={{ opacity: 1, y: 0 }}
                          className="absolute inset-0 bg-white/95 backdrop-blur-sm p-4 flex flex-col justify-between z-30 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Badge className={cn(
                                "text-[8px] px-1.5 py-0 rounded-sm border-none font-bold",
                                channel.isLive ? "bg-red-500 animate-pulse text-white" : "bg-slate-200 text-slate-600"
                              )}>
                                {channel.isLive ? 'LIVE' : 'OFFLINE'}
                              </Badge>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star 
                                    key={star}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRate(channel.id, star);
                                    }}
                                    className={cn(
                                      "w-3 h-3 cursor-pointer transition-colors",
                                      star <= Math.round(getAverageRating(channel.id)) 
                                        ? "text-primary fill-current" 
                                        : "text-slate-200 hover:text-primary/50"
                                    )}
                                  />
                                ))}
                              </div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(channel.id);
                                }}
                                className={cn(
                                  "ml-2 transition-colors",
                                  favorites.has(channel.id) ? "text-primary" : "text-slate-300 hover:text-primary"
                                )}
                              >
                                <Heart className={cn("w-3 h-3", favorites.has(channel.id) && "fill-current")} />
                              </button>
                            </div>
                            <p className="text-[10px] text-slate-600 leading-relaxed line-clamp-3 font-medium">
                              {channel.description}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 text-[8px] text-primary font-black uppercase tracking-[2px]">
                              <MonitorPlay className="w-3 h-3" />
                              Assistir Agora
                            </div>
                            <div className="text-[8px] text-slate-400 font-bold">
                              {ratings[channel.id]?.length || 0} avaliações
                            </div>
                          </div>
                        </motion.div>

                        <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors z-10" />
                      </div>
                      <div className="p-3 lg:p-4 flex flex-col items-center text-center">
                        <div className={cn(
                          "w-8 h-8 lg:w-12 lg:h-12 rounded-full border-2 bg-slate-50 flex items-center justify-center font-bold mb-2 lg:mb-3 text-[8px] lg:text-xs transition-colors",
                          selectedChannel.id === channel.id ? "border-primary text-primary shadow-sm" : "border-slate-100 text-slate-400 group-hover:border-primary/50 group-hover:text-primary/50"
                        )}>
                          {channel.name.substring(0, 3).toUpperCase()}
                        </div>
                        <p className={cn(
                          "text-[10px] lg:text-sm font-black truncate w-full transition-colors uppercase tracking-[1px]",
                          selectedChannel.id === channel.id ? "text-primary" : "text-slate-600 group-hover:text-slate-900"
                        )}>{channel.name}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Load More & Infinite Scroll Loader */}
          <div className="flex flex-col items-center justify-center py-12 gap-6">
            {displayCount < recommendedChannels.length && !isLoadingMore && (
              <Button 
                onClick={loadMore}
                variant="outline"
                className="border-slate-200 text-primary hover:bg-slate-50 hover:border-primary font-black uppercase tracking-[2px] text-[10px] px-10 py-6 rounded-xl shadow-sm group transition-all"
              >
                <Loader2 className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-700" />
                Carregar Mais Canais
              </Button>
            )}
            
            <div ref={loaderRef} className="h-1 w-full" />
            
            {isLoadingMore && (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-[10px] text-primary font-black uppercase tracking-[4px]">Sincronizando conteúdos...</p>
              </div>
            )}
          </div>
        </section>

        {/* Sports Section */}
        <section className="space-y-4 lg:space-y-6 pb-10 lg:pb-20">
          <div className="flex items-center justify-between border-l-4 border-primary pl-4 bg-gradient-to-r from-primary/5 to-transparent py-1">
            <h3 className="text-lg lg:text-xl font-black tracking-tight uppercase text-slate-900">Futebol: Próximos Jogos</h3>
            <button className="text-[10px] lg:text-xs text-primary font-black hover:text-slate-900 transition-colors uppercase tracking-[3px]">Agenda</button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
            {[
              { league: 'La Liga', teams: 'FC Barcelona vs Girona', time: 'Hoje 21:00' },
              { league: 'Premier League', teams: 'Liverpool vs Arsenal', time: 'Amanhã 17:30' },
              { league: 'Champions League', teams: 'PSG vs Barcelona', time: 'Quarta 20:45' },
              { league: 'Girabola', teams: 'Petro de Luanda vs Sagrada', time: 'Sábado 15:00' }
            ].map((match, i) => (
              <div key={i} className="h-[120px] lg:h-[140px] bg-white border border-slate-200 rounded-xl lg:rounded-2xl p-4 lg:p-5 flex flex-col justify-between hover:border-primary/60 hover:shadow-md transition-all group cursor-pointer">
                <span className="text-[9px] lg:text-[10px] uppercase tracking-widest text-primary font-black">{match.league}</span>
                <div className="text-xs lg:text-sm font-bold leading-tight group-hover:text-primary transition-colors text-slate-900">
                  {match.teams.split(' vs ').map((t, j) => (
                    <div key={j}>{t} {j === 0 && <span className="text-slate-300 mx-1">vs</span>}</div>
                  ))}
                </div>
                <div className="text-[9px] lg:text-[10px] bg-slate-50 px-2 py-1 rounded-full w-fit text-slate-500">
                  {match.time}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
