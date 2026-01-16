import dotenv from 'dotenv';
import { initDatabase } from '../db/database';
import { scrapeAllStores } from '../scrapers/index';

dotenv.config();

const runScraper = async () => {
  try {
    console.log('Initializing database...');
    await initDatabase();
    
    console.log('Starting scraping process...');
    await scrapeAllStores();
    
    console.log('Scraping completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Scraper error:', error);
    process.exit(1);
  }
};

runScraper();
