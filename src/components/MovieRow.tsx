import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, ThumbsUp } from 'lucide-react';
import { Movie } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

interface MovieRowProps {
  title: string;
  movies: Movie[];
}

export default function MovieRow({ title, movies }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6 px-4 md:px-12 py-10 group">
      <div className="flex items-center justify-between">
        <h2 className="text-lg md:text-xl font-black text-white/90 uppercase tracking-widest border-l-4 border-red-600 pl-4">
          {title}
        </h2>
      </div>
      
      <div className="relative group/row">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-20 bg-black/60 backdrop-blur-md px-3 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity border-r border-white/5"
        >
          <ChevronLeft className="text-white w-8 h-8" />
        </button>

        <div 
          ref={rowRef}
          className="flex space-x-4 overflow-x-hidden pb-6 pt-2"
        >
          {movies.map((movie) => (
            <motion.div 
              key={movie.id}
              whileHover={{ scale: 1.05, y: -5, zIndex: 30 }}
              onClick={() => navigate(`/watch/${movie.id}`)}
              className="relative min-w-[200px] md:min-w-[300px] aspect-video cursor-pointer rounded-lg overflow-hidden group/card shadow-2xl transition-all border border-white/5 bg-[#1a1a1a]"
            >
              <img 
                src={movie.thumbnail} 
                alt={movie.title}
                className="w-full h-full object-cover transition-all duration-500 group-hover/card:scale-110 group-hover/card:brightness-[0.3]"
              />
              
              <div className="absolute inset-0 p-5 flex flex-col justify-end opacity-0 group-hover/card:opacity-100 transition-all duration-300 translate-y-4 group-hover/card:translate-y-0">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-red-600 rounded-full p-2.5 shadow-lg shadow-red-600/40">
                    <Play className="w-4 h-4 fill-white text-white" />
                  </div>
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full p-2.5 hover:bg-white/20 transition">
                    <Plus className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full p-2.5 hover:bg-white/20 transition">
                    <ThumbsUp className="w-4 h-4 text-white" />
                  </div>
                </div>
                
                <h3 className="text-white font-black text-sm md:text-lg tracking-tight uppercase">{movie.title}</h3>
                
                <div className="flex items-center space-x-3 text-[10px] md:text-xs text-white/50 mt-2 font-bold uppercase tracking-wider">
                  <span className="text-green-500">98% Match</span>
                  <span className="bg-white/10 px-1.5 py-0.5 rounded border border-white/10">{movie.duration}</span>
                  <span className="bg-red-600/20 text-red-500 px-1.5 py-0.5 rounded border border-red-500/20">HD</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-20 bg-black/60 backdrop-blur-md px-3 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity border-l border-white/5"
        >
          <ChevronRight className="text-white w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
