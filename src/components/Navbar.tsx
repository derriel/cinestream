import React, { useState } from 'react';
import { Search, Bell, User, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NavbarProps {
  onSearch: (query: string) => void;
}

export default function Navbar({ onSearch }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${isScrolled ? 'bg-black/60 backdrop-blur-xl border-b border-white/5' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
      <div className="px-4 md:px-12 py-5 flex items-center justify-between">
        <div className="flex items-center space-x-10">
          <Link to="/" className="text-red-700 text-3xl font-black tracking-tighter uppercase italic drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]">CineStream</Link>
          <div className="hidden lg:flex space-x-6 text-white/70 text-[13px] font-medium tracking-wide">
            <Link to="/" className="text-white border-b-2 border-red-600 pb-1 transition-all">Home</Link>
            <Link to="/movies" className="hover:text-white transition-colors">TV Shows</Link>
            <Link to="/movies" className="hover:text-white transition-colors">Movies</Link>
            <Link to="/new" className="hover:text-white transition-colors">New & Popular</Link>
            <Link to="/admin" className="hover:text-red-500 transition-colors text-red-600 font-bold border-l border-white/10 pl-6">Admin Console</Link>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-white">
          <div className="relative flex items-center bg-white/5 border border-white/10 rounded-full px-4 py-1.5 focus-within:bg-white/10 focus-within:border-white/20 transition-all group">
            <Search className="w-4 h-4 text-white/50 group-focus-within:text-white" />
            <input 
              type="text" 
              placeholder="Search titles..." 
              onChange={(e) => onSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm placeholder:text-white/30 px-3 w-40 md:w-64"
            />
          </div>
          <Bell className="w-5 h-5 cursor-pointer text-white/70 hover:text-white transition-colors hidden sm:block" />
          <div className="w-8 h-8 rounded-md bg-gradient-to-tr from-purple-600 to-blue-500 border border-white/20 cursor-pointer hover:scale-110 transition-transform"></div>
          <button className="lg:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#141414]/95 absolute top-full left-0 w-full p-4 flex flex-col space-y-4 text-white border-t border-gray-800">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          <Link to="/movies" onClick={() => setIsMobileMenuOpen(false)}>Movies</Link>
          <Link to="/new" onClick={() => setIsMobileMenuOpen(false)}>New & Popular</Link>
          <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="text-red-500 font-bold">Admin Dashboard</Link>
        </div>
      )}
    </nav>
  );
}
