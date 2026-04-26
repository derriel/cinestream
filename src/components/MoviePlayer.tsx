import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { Movie, fetchMovies, fetchAds, Ad } from '../services/api';
import { ArrowLeft, ShieldAlert, ChevronRight } from 'lucide-react';

export default function MoviePlayer() {
  const Player = ReactPlayer as any;
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [showAd, setShowAd] = useState(false);
  const [activeAd, setActiveAd] = useState<Ad | null>(null);
  const [adTimer, setAdTimer] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setIsReady(false);
    setAdTimer(5);
    const loadData = async () => {
      try {
        const [movies, ads] = await Promise.all([fetchMovies(), fetchAds()]);
        const found = movies.find(m => m.id === id);
        setMovie(found || null);
        
        // Show ad if movies are found and ads exist
        if (found && ads.length > 0) {
          setActiveAd(ads[Math.floor(Math.random() * ads.length)]);
          setShowAd(true);
        }
      } catch (err) {
        console.error('Failed to initialize stream:', err);
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 1500);
      }
    };
    loadData();
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showAd && adTimer > 0) {
      interval = setInterval(() => {
        setAdTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showAd, adTimer]);

  useEffect(() => {
    // Safety timeout to ensure loading screen doesn't get stuck if onReady doesn't fire
    if (!isLoading && !showAd && !isReady) {
      const timer = setTimeout(() => {
        console.warn('Protocol Readiness Timeout: Forcing stream visibility');
        setIsReady(true);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, showAd, isReady]);

  if (!movie && !isLoading) {
    return (
      <div className="h-screen bg-[#050505] flex flex-col items-center justify-center text-white space-y-4">
        <h2 className="text-3xl font-black uppercase tracking-tighter">Signal Lost</h2>
        <p className="text-white/40 uppercase text-xs font-bold tracking-widest">Protocol mismatch: Movie not found</p>
        <button onClick={() => navigate('/')} className="bg-white text-black px-8 py-3 rounded-xl font-black uppercase text-xs">Return to Logic</button>
      </div>
    );
  }

  const getFullUrl = (url: string) => {
    if (!url) return '';
    // Use relative paths directly for local uploads to ensure correct resolution in iframe signals
    return url;
  };

  const handleVideoError = (err: any) => {
    console.error('Video playback failed:', err, 'URL:', movie?.videoUrl);
    alert(`Playback Error: Could not load the stream. Please ensure the link is valid (YouTube or direct video file). URL: ${movie?.videoUrl}`);
  };

  const isLocalFile = movie?.videoUrl.startsWith('/uploads/');

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden font-sans">
      {/* Cinematic Loading Overlay */}
      {(isLoading || (!isReady && !showAd)) && (
        <div className="absolute inset-0 z-[60] bg-black flex flex-col items-center justify-center space-y-6">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin shadow-2xl shadow-red-600/20"></div>
          <div className="space-y-2 text-center">
            <p className="text-white font-black uppercase tracking-[0.3em] text-xs">Initializing Stream</p>
            <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Decrypting Protocol Layer</p>
          </div>
        </div>
      )}

      {/* Ad Layer */}
      {showAd && activeAd && movie && (
        <div className="absolute inset-0 z-50 bg-black overflow-hidden group">
          <img src={activeAd.imageUrl} className="w-full h-full object-cover opacity-60 scale-105 group-hover:scale-100 transition-transform duration-[10s]" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40"></div>
          
          <div className="absolute top-10 left-10">
             <div className="flex items-center space-x-3 bg-red-600 px-4 py-2 rounded-full shadow-2xl">
                <ShieldAlert className="w-4 h-4 text-white" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white">Commercial Break</span>
             </div>
          </div>

          <div className="absolute bottom-20 left-10 max-w-xl">
             <h2 className="text-white text-5xl font-black uppercase tracking-tighter italic mb-4 leading-none">{activeAd.name}</h2>
             <p className="text-white/60 text-sm font-medium uppercase tracking-wide leading-relaxed">Upgrade your protocol to bypass these interruptions. Access the full spectrum of the CineStream Archive today.</p>
          </div>

          <div className="absolute bottom-10 right-10 flex items-center space-x-6">
            <div className="flex flex-col items-end">
               <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">Resuming in</p>
               <p className="text-white text-4xl font-black italic">{adTimer}s</p>
            </div>
            {adTimer <= 0 && (
              <button 
                onClick={() => setShowAd(false)}
                className="bg-white text-black px-10 py-5 rounded-full font-black uppercase text-xs tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center"
              >
                Skip Intel <ChevronRight className="ml-2 w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Video Controls Header */}
      {movie && (
        <>
          <div className="absolute top-0 left-0 right-0 p-8 z-40 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between opacity-0 hover:opacity-100 transition-opacity duration-300">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center space-x-4 text-white group"
            >
              <div className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/10 group-hover:bg-red-600 transition-all">
                <ArrowLeft className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Now Streaming</p>
                <h2 className="text-xl font-black uppercase tracking-tight">{movie.title}</h2>
              </div>
            </button>

            <div className="flex items-center space-x-6">
               <div className="flex flex-col items-end text-right">
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Live Signal</span>
                  <span className="text-xs text-white/60 font-bold uppercase tracking-tighter">HD Content // High Fidelity</span>
               </div>
               <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
               </div>
            </div>
          </div>

          <div className="w-full h-full bg-black flex items-center justify-center relative">
            {isLocalFile ? (
              <video
                key={movie.id}
                src={getFullUrl(movie.videoUrl)}
                className="w-full h-full max-h-screen"
                controls
                autoPlay={!showAd && !isLoading}
                preload="auto"
                crossOrigin="anonymous"
                onCanPlay={() => {
                  console.log('[Player] Protocol: Signal Locked (Can Play)');
                  setIsReady(true);
                }}
                onError={(e) => {
                  console.error('[Player] Stream failure detected:', e);
                  handleVideoError(e);
                }}
                onEnded={() => navigate('/')}
                playsInline
              />
            ) : (
              <Player
                key={movie.id}
                url={getFullUrl(movie.videoUrl)}
                width="100%"
                height="100%"
                controls
                playing={!showAd && !isLoading}
                onReady={() => {
                  console.log('[Player] ReactPlayer: Link Resolved');
                  setIsReady(true);
                }}
                onError={handleVideoError}
                onEnded={() => navigate('/')}
                playsInline
              />
            )}
            
            {/* Stream Diagnostics Overlay (Visible on hover or failure) */}
            <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="flex items-center space-x-2">
                <div className={`w-1.5 h-1.5 rounded-full ${isReady ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                <p className="text-[8px] font-black uppercase tracking-widest text-white/60">
                  {isReady ? 'Stream Active' : 'Buffering Signal'} // {movie.videoUrl}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
