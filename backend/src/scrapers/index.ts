import { scrapeNike } from './nike';
import { scrapeAdidas } from './adidas';
import { scrapePuma } from './puma';
import { scrapeNewBalance } from './newBalance';

export const scrapeAllStores = async () => {
  console.log('Starting scraping process...');
  
  try {
    const results = await Promise.allSettled([
      scrapeNike(),
      scrapeAdidas(),
      scrapePuma(),
      scrapeNewBalance()
    ]);

    results.forEach((result, index) => {
      const stores = ['Nike', 'Adidas', 'Puma', 'New Balance'];
      if (result.status === 'fulfilled') {
        console.log(`✓ ${stores[index]} scraped successfully`);
      } else {
        console.error(`✗ ${stores[index]} scraping failed:`, result.reason);
      }
    });

    console.log('Scraping process completed');
  } catch (error) {
    console.error('Error in scrapeAllStores:', error);
  }
};

// Schedule periodic scraping
export const startScrapingSchedule = () => {
  const interval = parseInt(process.env.SCRAPE_INTERVAL || '86400000'); // 24 hours default
  
  console.log(`Scheduling scraping every ${interval}ms`);
  
  setInterval(() => {
    scrapeAllStores().catch(err => console.error('Scheduled scraping error:', err));
  }, interval);
};
