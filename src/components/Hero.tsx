import React from 'react';
import { Play, Info } from 'lucide-react';
import { Movie } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface HeroProps {
  movie: Movie | null;
}

export default function Hero({ movie }: HeroProps) {
  const navigate = useNavigate();

  if (!movie) return (
    <div className="h-[80vh] flex items-center justify-center bg-[#141414]">
      <div className="animate-pulse text-gray-500">Loading featured...</div>
    </div>
  );

  return (
    <div className="relative h-[80vh] w-full text-white">
      <div className="absolute inset-0">
        <img 
          src={movie.thumbnail} 
          alt={movie.title}
          className="h-full w-full object-cover brightness-[0.4]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent z-10" />
      </div>

      <div className="absolute top-[35%] left-4 md:left-12 max-w-2xl space-y-6 z-20">
        <div className="flex items-center gap-3">
          <span className="bg-red-600 text-[10px] font-black px-2 py-0.5 rounded shadow-lg shadow-red-600/20 uppercase tracking-wider">TOP 10</span>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80 drop-shadow-md italic">#1 Trending Worldwide Today</span>
        </div>
        
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter uppercase leading-none drop-shadow-2xl">
          {movie.title}
        </h1>
        
        <p className="text-base md:text-xl text-white/70 line-clamp-3 font-medium max-w-lg leading-relaxed">
          {movie.description}
        </p>
        
        <div className="flex items-center space-x-4 pt-4">
          <button 
            onClick={() => navigate(`/watch/${movie.id}`)}
            className="flex items-center px-10 py-3.5 bg-white text-black rounded font-black hover:bg-white/90 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/5 uppercase text-sm tracking-wide"
          >
            <Play className="mr-2 fill-black w-5 h-5" /> Play Now
          </button>
          <button className="flex items-center px-10 py-3.5 bg-white/10 backdrop-blur-md text-white rounded font-black border border-white/20 hover:bg-white/20 transition-all hover:scale-105 active:scale-95 uppercase text-sm tracking-wide">
            <Info className="mr-2 w-5 h-5" /> More Info
          </button>
        </div>
      </div>
    </div>
  );
}
