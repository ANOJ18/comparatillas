import { Router, Request, Response } from 'express';
import { runQuery } from '../db/database';

const router = Router();

// Get all stores
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT id, name, url, logo_url, is_active 
      FROM stores 
      WHERE is_active = 1
      ORDER BY name
    `;

    const stores = await runQuery(query);

    res.json({
      stores,
      total: stores.length,
      status: 'success'
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Failed to get stores' });
  }
});

export default router;
