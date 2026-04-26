import { GoogleGenAI } from '@google/genai';

export interface Movie {
  id: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  category: string;
  description: string;
  releaseYear: number;
  subtitles: string[];
  duration: string;
}

export interface Ad {
  id: string;
  name: string;
  imageUrl: string;
  link: string;
}

export const fetchMovies = async (): Promise<Movie[]> => {
  const res = await fetch('/api/movies');
  return res.json();
};

export const fetchAds = async (): Promise<Ad[]> => {
  const res = await fetch('/api/ads');
  return res.json();
};

export const createMovie = async (movie: Omit<Movie, 'id'>): Promise<Movie> => {
  const res = await fetch('/api/movies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movie),
  });
  return res.json();
};

export const updateMovie = async (id: string, movie: Partial<Movie>): Promise<Movie> => {
  const res = await fetch(`/api/movies/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movie),
  });
  return res.json();
};

export const deleteMovie = async (id: string): Promise<void> => {
  await fetch(`/api/movies/${id}`, { method: 'DELETE' });
};

export const createAd = async (ad: Omit<Ad, 'id'>): Promise<Ad> => {
  const res = await fetch('/api/ads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ad),
  });
  return res.json();
};

export const deleteAd = async (id: string): Promise<void> => {
  await fetch(`/api/ads/${id}`, { method: 'DELETE' });
};

export const getRecommendations = async (userHistory: string, allMovies: Movie[]): Promise<Movie[]> => {
  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is missing');
    return [];
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Prepare a concise list for the prompt to save tokens
    const movieList = allMovies.map(m => ({ title: m.title, category: m.category }));
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on the following user viewing history: "${userHistory}", recommend up to 3 movies from this catalog: ${JSON.stringify(movieList)}. Return ONLY a JSON array of movie titles.`,
    });

    const text = response.text || '[]';
    // Clean potential markdown blocks
    const jsonStr = text.replace(/```json|```/g, '').trim();
    const recommendations = JSON.parse(jsonStr);
    
    return allMovies.filter((m: any) => recommendations.includes(m.title));
  } catch (error) {
    console.error('Failed to get AI recommendations:', error);
    return [];
  }
};
