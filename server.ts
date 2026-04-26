import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

const DATA_FILE = path.join(__dirname, 'data.json');

// Multer setup for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'video') {
      if (!file.originalname.toLowerCase().endsWith('.mp4')) {
        return cb(new Error('Only MP4 video files are allowed!'));
      }
    }
    cb(null, true);
  }
});

// Initialize dummy data if not exists
if (!fs.existsSync(DATA_FILE)) {
  const initialData = {
    movies: [
      {
        id: '1',
        title: 'Big Buck Bunny',
        thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=60',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        category: 'Sci-Fi',
        description: 'A large and lovable rabbit is bullied by three smaller squirrels. He eventually gets his revenge in a very clever way.',
        releaseYear: 2010,
        subtitles: ['English', 'Indonesian'],
        duration: '9m 56s'
      },
      {
        id: '2',
        title: 'Sintel',
        thumbnail: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&auto=format&fit=crop&q=60',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        category: 'Action',
        description: 'A young woman named Sintel searches for her companion, a baby dragon named Scales.',
        releaseYear: 2011,
        subtitles: ['English'],
        duration: '14m 48s'
      }
    ],
    ads: [
      { id: '1', name: 'Subscription Promo', imageUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800&auto=format&fit=crop&q=60', link: '#' }
    ]
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

const getData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
const saveData = (data: any) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', '*');
    res.header('Access-Control-Expose-Headers', 'Content-Length, Content-Range');
    res.header('Accept-Ranges', 'bytes');
    next();
  }, express.static(UPLOADS_DIR));

  // Handle file uploads FIRST before general body parsing to handle large multipart streams
  app.post('/api/upload', (req, res, next) => {
    console.log('[Server] Upload request received at /api/upload');
    upload.fields([{ name: 'video' }, { name: 'thumbnail' }])(req, res, (err) => {
      if (err) {
        console.error('[Server] Multer error:', err);
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ error: 'Payload too large', details: 'The file size exceeds the 500MB limit. However, proxy limits of 100MB may apply.' });
        }
        return res.status(500).json({ error: 'Upload failed', details: err.message });
      }
      console.log('[Server] Multer finished parsing files');
      next();
    });
  }, (req: any, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const result: any = {};
      
      if (files && files.video && files.video.length > 0) {
        result.videoUrl = `/uploads/${files.video[0].filename}`;
        console.log('[Server] Video saved at:', result.videoUrl);
      }
      
      if (files && files.thumbnail && files.thumbnail.length > 0) {
        result.thumbnailUrl = `/uploads/${files.thumbnail[0].filename}`;
        console.log('[Server] Thumbnail saved at:', result.thumbnailUrl);
      }
      
      if (Object.keys(result).length === 0) {
        console.warn('[Server] No files found in request');
        return res.status(400).json({ error: 'No files uploaded' });
      }

      res.json(result);
    } catch (error: any) {
      console.error('[Server] Upload route error:', error);
      res.status(500).json({ error: 'Internal server error during upload', details: error.message });
    }
  });

  // API Routes
  app.get('/api/movies', (req, res) => {
    const { movies } = getData();
    res.json(movies);
  });

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // Capture body-parser errors (like Payload Too Large for JSON/URL-Encoded)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && err.type === 'entity.too.large') {
      console.error('[Server] Body-parser error:', err);
      return res.status(413).json({ error: 'Payload too large', details: 'The transmission size exceeds the maximum protocol limit (100MB).' });
    }
    next(err);
  });


  app.post('/api/movies', (req, res) => {
    console.log('[Server] Creating new movie:', req.body.title);
    const data = getData();
    const newMovie = { ...req.body, id: Date.now().toString() };
    data.movies.push(newMovie);
    saveData(data);
    res.status(201).json(newMovie);
  });

  app.put('/api/movies/:id', (req, res) => {
    const data = getData();
    const index = data.movies.findIndex((m: any) => m.id === req.params.id);
    if (index !== -1) {
      data.movies[index] = { ...data.movies[index], ...req.body };
      saveData(data);
      res.json(data.movies[index]);
    } else {
      res.status(404).json({ error: 'Movie not found' });
    }
  });

  app.delete('/api/movies/:id', (req, res) => {
    const data = getData();
    data.movies = data.movies.filter((m: any) => m.id !== req.params.id);
    saveData(data);
    res.status(204).send();
  });

  app.get('/api/ads', (req, res) => {
    const { ads } = getData();
    res.json(ads);
  });

  app.post('/api/ads', (req, res) => {
    const data = getData();
    const newAd = { ...req.body, id: Date.now().toString() };
    data.ads.push(newAd);
    saveData(data);
    res.status(201).json(newAd);
  });

  app.delete('/api/ads/:id', (req, res) => {
    const data = getData();
    data.ads = data.ads.filter((a: any) => a.id !== req.params.id);
    saveData(data);
    res.status(204).send();
  });

  // AI Recommendation Endpoint (Now a simple proxy or removed if calling directly from FE)
  // According to guidelines, Gemini should be called from Frontend.
  // We will keep this endpoint as a simple "get all movies" for the FE to process if needed, 
  // or just let the FE handle it entirely.
  
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
