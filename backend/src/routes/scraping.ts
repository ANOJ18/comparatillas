import { Router, Request, Response } from 'express';
import { scrapeAllStores } from '../scrapers/index';

const router = Router();

// Trigger manual scraping
router.post('/trigger', async (req: Request, res: Response) => {
  try {
    console.log('Manual scraping triggered');
    
    // Run scraping in background (don't wait for completion)
    scrapeAllStores().catch(err => console.error('Scraping error:', err));

    res.json({
      status: 'scraping_started',
      message: 'Web scraping job has been initiated'
    });
  } catch (error) {
    console.error('Scraping trigger error:', error);
    res.status(500).json({ error: 'Failed to trigger scraping' });
  }
});

// Get scraping status
router.get('/status', async (req: Request, res: Response) => {
  try {
    res.json({
      status: 'operational',
      lastScrape: new Date().toISOString(),
      stores: ['Nike', 'Adidas', 'Puma', 'New Balance']
    });
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json({ error: 'Failed to get status' });
  }
});

export default router;
