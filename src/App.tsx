import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MovieRow from './components/MovieRow';
import MoviePlayer from './components/MoviePlayer';
import AdminPanel from './components/AdminPanel';
import { Movie, fetchMovies, getRecommendations } from './services/api';
import { TrendingUp, Sparkles, Wand2 } from 'lucide-react';

function HomePage({ movies, searchQuery }: { movies: Movie[], searchQuery: string }) {
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);

  useEffect(() => {
    const loadRecs = async () => {
      // Simulate user history for AI logic
      const history = movies.slice(0, 2).map(m => m.title).join(', ');
      if (history) {
        setIsLoadingRecs(true);
        try {
          const recs = await getRecommendations(history, movies);
          setRecommendations(recs);
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoadingRecs(false);
        }
      }
    };
    loadRecs();
  }, [movies]);

  const filteredMovies = movies.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(movies.map(m => m.category)));

  if (searchQuery) {
    return (
      <div className="pt-32 min-h-screen bg-[#050505] px-4 md:px-12">
        <h2 className="text-white/40 text-xs font-black uppercase tracking-[0.2em] mb-10">Search Intelligence: <span className="text-white">"{searchQuery}"</span></h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {filteredMovies.map(movie => (
            <div key={movie.id} className="cursor-pointer group relative">
               <div className="aspect-video overflow-hidden rounded-lg border border-white/5 group-hover:border-white/20 transition-all shadow-2xl bg-white/5">
                 <img src={movie.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition duration-500 group-hover:brightness-50" />
               </div>
               <p className="text-white/70 mt-3 font-black text-[11px] uppercase tracking-wider group-hover:text-red-500 transition-colors">{movie.title}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#050505] min-h-screen pb-20">
      <Hero movie={movies[0] || null} />
      
      <div className="-mt-32 relative z-10 pb-12 space-y-4">
        {recommendations.length > 0 && (
          <div className="bg-black/40 backdrop-blur-3xl border-y border-white/5 py-8 mb-8">
            <div className="container mx-auto">
              <div className="px-4 md:px-12 mb-2 flex items-center space-x-3 text-red-500">
                <div className="bg-red-600/10 p-1.5 rounded border border-red-600/20">
                  <Wand2 className="w-4 h-4 animate-pulse-slow" />
                </div>
                <span className="font-black uppercase tracking-[0.3em] text-[10px]">AI Synchronization: Complete</span>
              </div>
              <MovieRow title="Based on Your History" movies={recommendations} />
            </div>
          </div>
        )}
        
        <div className="space-y-2">
          {categories.map(cat => (
            <MovieRow 
              key={cat} 
              title={cat} 
              movies={movies.filter(m => m.category === cat)} 
            />
          ))}

          <MovieRow title="Trending Architecture" movies={[...movies].reverse()} />
        </div>
      </div>

      <footer className="px-4 md:px-12 py-24 bg-black border-t border-white/5 text-white/20 text-[10px] font-bold uppercase tracking-widest leading-loose">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16 opacity-50 hover:opacity-100 transition-opacity">
          <ul className="space-y-4 cursor-pointer">
            <li className="hover:text-white transition">Audio Matrix</li>
            <li className="hover:text-white transition">Support Node</li>
            <li className="hover:text-white transition">Vouchers</li>
            <li className="hover:text-white transition">Apparel</li>
          </ul>
          <ul className="space-y-4 cursor-pointer">
            <li className="hover:text-white transition">Media Hub</li>
            <li className="hover:text-white transition">Stakeholders</li>
            <li className="hover:text-white transition">Careers</li>
            <li className="hover:text-white transition">Protocol</li>
          </ul>
          <ul className="space-y-4 cursor-pointer">
            <li className="hover:text-white transition">Cyber Privacy</li>
            <li className="hover:text-white transition">Legal Core</li>
            <li className="hover:text-white transition">Identity Preferences</li>
            <li className="hover:text-white transition">Entity Info</li>
          </ul>
          <ul className="space-y-4 cursor-pointer">
            <li className="hover:text-white transition">Signal Us</li>
          </ul>
        </div>
        <div className="flex items-center justify-between border-t border-white/5 pt-8">
          <p>© 2024 CineStream Protocol. All rights reserved.</p>
          <div className="flex space-x-6">
            <div className="w-8 h-8 rounded glass flex items-center justify-center cursor-pointer hover:border-white/20 transition-all">FB</div>
            <div className="w-8 h-8 rounded glass flex items-center justify-center cursor-pointer hover:border-white/20 transition-all">IG</div>
            <div className="w-8 h-8 rounded glass flex items-center justify-center cursor-pointer hover:border-white/20 transition-all">X</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMovies().then(setMovies);
  }, []);

  return (
    <Router>
      <Navbar onSearch={setSearchQuery} />
      <Routes>
        <Route path="/" element={<HomePage movies={movies} searchQuery={searchQuery} />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/watch/:id" element={<MoviePlayer />} />
      </Routes>
    </Router>
  );
}
