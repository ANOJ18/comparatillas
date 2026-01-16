import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './db/database';
import searchRoutes from './routes/search';
import scrapingRoutes from './routes/scraping';
import storesRoutes from './routes/stores';

// Cargar .env desde la carpeta backend (o raíz si estamos ejecutando desde allí)
dotenv.config();
dotenv.config({ path: '.env' });
dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 8001;

// Middleware
app.use(cors());
app.use(express.json());

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Routes
app.use('/api/search', searchRoutes);
app.use('/api/scrape', scrapingRoutes);
app.use('/api/stores', storesRoutes);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Initialize database and start server
const startServer = async () => {
  try {
    await initDatabase();
    console.log('✓ Database initialized');

    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
