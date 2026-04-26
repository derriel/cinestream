import React, { useState, useEffect } from 'react';
import { Movie, createMovie, deleteMovie, fetchMovies, updateMovie, Ad, fetchAds, createAd, deleteAd } from '../services/api';
import { Plus, Trash2, Edit2, ShieldAlert, Film, Layout, AlertCircle } from 'lucide-react';

export default function AdminPanel() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [activeTab, setActiveTab] = useState<'movies' | 'ads'>('movies');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newMovie, setNewMovie] = useState<Partial<Movie>>({
    title: '', thumbnail: '', videoUrl: '', category: '', description: '', releaseYear: 2024, duration: '2h 00m', subtitles: ['English']
  });
  const [newAd, setNewAd] = useState<Partial<Ad>>({ name: '', imageUrl: '', link: '#' });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [m, a] = await Promise.all([fetchMovies(), fetchAds()]);
    setMovies(m);
    setAds(a);
  };

  const uploadFiles = (formData: FormData): Promise<any> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload', true);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(percent);
          console.log(`[Admin] Upload segment completed: ${percent}%`);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch (e) {
            reject(new Error('Buffer parsing failure from server response'));
          }
        } else {
          let errorMsg = `Server Protocol Error (HTTP ${xhr.status})`;
          try {
            const err = JSON.parse(xhr.responseText);
            errorMsg = err.details || err.error || errorMsg;
          } catch (e) {
            // Fallback if not JSON
            if (xhr.statusText) errorMsg += `: ${xhr.statusText}`;
            if (xhr.responseText && xhr.responseText.length < 100) {
              errorMsg += ` - ${xhr.responseText}`;
            }
          }
          reject(new Error(errorMsg));
        }
      };

      xhr.ontimeout = () => reject(new Error('Upload duration exceeded protocol limits (Timeout)'));
      xhr.onerror = () => reject(new Error(`Network interface disruption during transmission (Status: ${xhr.status})`));
      
      // Set reasonable timeout for large uploads (10 minutes)
      xhr.timeout = 600000; 
      xhr.send(formData);
    });
  };

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[Admin] Starting movie submission process...');
    setIsUploading(true);
    setUploadProgress(0);
    
    let videoUrl = newMovie.videoUrl;
    let thumbnailUrl = newMovie.thumbnail;

    try {
      if (videoFile || thumbFile) {
        // Client-side environment limit check (100MB is the common proxy limit)
        const MAX_SIZE = 100 * 1024 * 1024;
        if (videoFile) {
          if (!videoFile.name.toLowerCase().endsWith('.mp4')) {
             throw new Error('Unsupported format: Only .MP4 files are allowed for local uploads.');
          }
          if (videoFile.size > MAX_SIZE) {
             throw new Error(`File too large: Video is ${(videoFile.size / 1024 / 1024).toFixed(2)}MB. The environment protocol limit is 100MB. Please use an external link instead.`);
          }
        }

        console.log('[Admin] Selected local files detected. Beginning upload sequence...');
        const formData = new FormData();
        if (videoFile) formData.append('video', videoFile);
        if (thumbFile) formData.append('thumbnail', thumbFile);

        const uploadResult = await uploadFiles(formData);
        console.log('[Admin] Upload successful. Mapping received asset paths...');
        if (uploadResult.videoUrl) videoUrl = uploadResult.videoUrl;
        if (uploadResult.thumbnailUrl) thumbnailUrl = uploadResult.thumbnailUrl;
      }

      console.log('[Admin] Committing changes to database...');
      if (editingId) {
        await updateMovie(editingId, { ...newMovie, videoUrl, thumbnail: thumbnailUrl } as Partial<Movie>);
        console.log('[Admin] Update protocol complete.');
      } else {
        await createMovie({ ...newMovie, videoUrl: videoUrl || '', thumbnail: thumbnailUrl || '' } as Omit<Movie, 'id'>);
        console.log('[Admin] Creation protocol complete.');
      }
      
      console.log('[Admin] Refreshing local cache...');
      await loadData();
      
      setIsAdding(false);
      setEditingId(null);
      setVideoFile(null);
      setThumbFile(null);
      setNewMovie({ title: '', thumbnail: '', videoUrl: '', category: '', description: '', releaseYear: 2024, duration: '2h 00m', subtitles: ['English'] });
      alert(editingId ? 'Movie updated successfully!' : 'Movie published successfully!');
    } catch (err) {
      console.error('[Admin] Protocol operational failure:', err);
      alert(`Critical System Failure: ${err instanceof Error ? err.message : 'Unknown technical error'}`);
    } finally {
      console.log('[Admin] Releasing UI lock.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleEdit = (movie: Movie) => {
    setNewMovie(movie);
    setEditingId(movie.id);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAd(newAd as Omit<Ad, 'id'>);
    loadData();
    setNewAd({ name: '', imageUrl: '', link: '#' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this content?')) {
      await deleteMovie(id);
      loadData();
    }
  };

  const handleDeleteAd = async (id: string) => {
    if (confirm('Are you sure you want to delete this ad?')) {
      await deleteAd(id);
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 px-4 md:px-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div className="flex items-center space-x-4">
          <div className="bg-red-600/20 p-3 rounded-xl border border-red-600/30">
            <ShieldAlert className="text-red-500 w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter uppercase italic">Control Center</h1>
            <p className="text-white/40 text-xs font-bold uppercase tracking-widest mt-1 flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
              Live System Status: Secured
            </p>
          </div>
        </div>
        <div className="flex glass p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('movies')}
            className={`px-6 py-2.5 rounded-lg text-sm font-black uppercase tracking-wide transition-all ${activeTab === 'movies' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-white/40 hover:text-white'}`}
          >
            Movies
          </button>
          <button 
            onClick={() => setActiveTab('ads')}
            className={`px-6 py-2.5 rounded-lg text-sm font-black uppercase tracking-wide transition-all ${activeTab === 'ads' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-white/40 hover:text-white'}`}
          >
            Monetization
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Statistics or Alerts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Live Analytics</h3>
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <p className="text-3xl font-black">{movies.length}</p>
                <p className="text-[10px] text-white/30 uppercase mt-1">Catalog Titles</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <p className="text-3xl font-black">{ads.length}</p>
                <p className="text-[10px] text-white/30 uppercase mt-1">Active Banners</p>
              </div>
            </div>
          </div>

          <div className="bg-red-900/10 border border-red-900/30 p-6 rounded-2xl">
             <div className="flex items-center space-x-2 text-red-500 mb-3">
               <AlertCircle className="w-5 h-5" />
               <span className="font-black uppercase text-xs tracking-widest">Protocol Warning</span>
             </div>
             <p className="text-[11px] text-red-400/70 font-medium leading-relaxed uppercase tracking-tight">Ensure all video assets are encoded as MP4. Malformed extensions will be purged automatically by the Archive System.</p>
          </div>
        </div>

        {/* Content Management Area */}
        <div className="lg:col-span-3">
          {activeTab === 'movies' ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center glass p-5 rounded-2xl">
                <h2 className="text-lg font-black uppercase tracking-widest flex items-center text-white/80"><Film className="mr-3 text-red-600" /> Catalog Manager</h2>
                <button 
                  onClick={() => {
                    setIsAdding(!isAdding);
                    if (isAdding) {
                      setEditingId(null);
                      setNewMovie({ title: '', thumbnail: '', videoUrl: '', category: '', description: '', releaseYear: 2024, duration: '2h 00m', subtitles: ['English'] });
                    }
                  }}
                  className="bg-white text-black font-black uppercase text-xs px-6 py-2.5 rounded-lg flex items-center hover:scale-105 active:scale-95 transition-all"
                >
                  {isAdding ? 'Close Portal' : 'Add Title'}
                </button>
              </div>

              {isAdding && (
                <form onSubmit={handleAddMovie} className="glass p-8 rounded-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">
                  <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-xl flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                    <div className="text-[10px] text-yellow-200/70 font-bold uppercase tracking-tight leading-relaxed">
                      Protocol Limit: Files above 100MB may be rejected by the environment proxy. For large master files, please use an external link (YouTube/Vimeo/Direct CDN). Required: MP4 only.
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Movie Identity</label>
                      <input required type="text" value={newMovie.title} onChange={e => setNewMovie({...newMovie, title: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-red-600 transition-all outline-none" placeholder="Title" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Classification</label>
                      <select required value={newMovie.category} onChange={e => setNewMovie({...newMovie, category: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-red-600 transition-all outline-none">
                        <option value="">Select Genre</option>
                        <option value="Action">Action</option>
                        <option value="Sci-Fi">Sci-Fi</option>
                        <option value="Drama">Drama</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Asset Management (URLs or Upload)</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase font-black">Thumbnail Artifact</p>
                          <input type="text" value={newMovie.thumbnail} onChange={e => setNewMovie({...newMovie, thumbnail: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-red-600 outline-none" placeholder="External URL" />
                          <div className="flex items-center justify-center border-2 border-dashed border-white/5 rounded-xl p-4 hover:border-red-600/30 transition-all cursor-pointer relative bg-white/[0.02]">
                             <input type="file" accept="image/*" onChange={e => setThumbFile(e.target.files?.[0] || null)} className="absolute inset-0 opacity-0 cursor-pointer" />
                             <div className="text-center">
                                <Plus className="w-4 h-4 text-white/30 mx-auto mb-1" />
                                <p className="text-[9px] text-white/40 font-black uppercase">{thumbFile ? thumbFile.name : 'Selection Local Image'}</p>
                             </div>
                          </div>
                       </div>
                       <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase font-black">Video Stream Source</p>
                          <input type="text" value={newMovie.videoUrl} onChange={e => setNewMovie({...newMovie, videoUrl: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-red-600 outline-none" placeholder="YouTube, Vimeo, or Direct link" />
                          <div className="flex items-center justify-center border-2 border-dashed border-white/5 rounded-xl p-4 hover:border-red-600/30 transition-all cursor-pointer relative bg-white/[0.02]">
                             <input type="file" accept=".mp4" onChange={e => {
                               const file = e.target.files?.[0];
                               if (file && !file.name.toLowerCase().endsWith('.mp4')) {
                                 alert('System Lock: Only .MP4 files are accepted.');
                                 e.target.value = '';
                                 setVideoFile(null);
                                 return;
                               }
                               setVideoFile(file || null);
                             }} className="absolute inset-0 opacity-0 cursor-pointer" />
                             <div className="text-center">
                                <Plus className="w-4 h-4 text-white/30 mx-auto mb-1" />
                                <p className="text-[9px] text-white/40 font-black uppercase">{videoFile ? videoFile.name : 'Selection Local Master (.MP4)'}</p>
                                <p className="text-[8px] text-white/20 uppercase mt-1 font-black">Environment Limit: 100MB</p>
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Narrative Overview</label>
                    <textarea required value={newMovie.description} onChange={e => setNewMovie({...newMovie, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-red-600 outline-none h-32" placeholder="Synopsis..." />
                  </div>
                  <div className="flex justify-end items-center space-x-6 border-t border-white/5 pt-6">
                    <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-[11px] font-black uppercase text-white/40 hover:text-white transition">Abandon</button>
                    <button type="submit" disabled={isUploading} className={`bg-red-600 px-10 py-3 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {isUploading ? `Uploading ${uploadProgress}%` : (editingId ? 'Update Archive' : 'Publish to CDN')}
                    </button>
                  </div>
                </form>
              )}

              <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/[0.02] text-white/30 text-[10px] font-black uppercase tracking-[0.2em]">
                      <tr>
                        <th className="px-8 py-5">Intel</th>
                        <th className="px-8 py-5">Genre</th>
                        <th className="px-8 py-5">Archive</th>
                        <th className="px-8 py-5 text-right">Ops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {movies.map(m => (
                        <tr key={m.id} className="hover:bg-white/[0.02] transition-colors group">
                          <td className="px-8 py-5 flex items-center space-x-4">
                            <div className="w-16 h-10 rounded overflow-hidden border border-white/10 group-hover:border-white/20 transition-all">
                              <img src={m.thumbnail} className="w-full h-full object-cover" alt="" />
                            </div>
                            <div>
                               <p className="font-black text-sm uppercase tracking-tight">{m.title}</p>
                               <p className="text-[10px] text-white/30 font-bold uppercase">{m.duration}</p>
                            </div>
                          </td>
                          <td className="px-8 py-5"><span className="text-[10px] font-bold text-white/50 bg-white/5 px-2 py-1 rounded uppercase border border-white/10">{m.category}</span></td>
                          <td className="px-8 py-5 text-xs text-white/30 font-bold">{m.releaseYear}</td>
                          <td className="px-8 py-5 text-right space-x-4">
                            <button onClick={() => handleEdit(m)} className="text-white/30 hover:text-white transition-colors"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(m.id)} className="text-red-900 group-hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="glass p-10 rounded-2xl">
                 <div className="flex items-center space-x-3 mb-10">
                    <Layout className="text-red-600 w-8 h-8" />
                    <h2 className="text-2xl font-black uppercase tracking-tighter">Campaign Engine</h2>
                 </div>
                 
                 <form onSubmit={handleAddAd} className="space-y-8 mb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Promotion Signal</label>
                        <input required type="text" value={newAd.name} onChange={e => setNewAd({...newAd, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-red-600 outline-none" placeholder="Signal Label" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">VFX Layer (Image)</label>
                        <input required type="text" value={newAd.imageUrl} onChange={e => setNewAd({...newAd, imageUrl: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-red-600 outline-none" placeholder="https://..." />
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-white text-black py-4 rounded-xl font-black uppercase text-xs tracking-[0.2em] hover:bg-white/90 transition-all shadow-2xl">Deploy to Frontline</button>
                 </form>

                 <div className="space-y-4">
                   <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] border-b border-white/5 pb-4">Live Inventory</h3>
                   <div className="grid grid-cols-1 gap-4">
                     {ads.map(ad => (
                       <div key={ad.id} className="flex items-center justify-between p-5 bg-white/5 border border-white/5 rounded-xl group hover:border-white/10 transition-all">
                          <div className="flex items-center space-x-6">
                            <img src={ad.imageUrl} className="w-24 h-14 object-cover rounded-lg shadow-2xl" alt="" />
                            <div>
                              <p className="font-black uppercase tracking-tight text-white/90">{ad.name}</p>
                              <p className="text-[10px] text-white/30 font-bold uppercase mt-1">Internal Protocol: {ad.id}</p>
                            </div>
                          </div>
                          <button onClick={() => handleDeleteAd(ad.id)} className="text-white/20 group-hover:text-red-500 transition-all"><Trash2 className="w-5 h-5" /></button>
                       </div>
                     ))}
                   </div>
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
