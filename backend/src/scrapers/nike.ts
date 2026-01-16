import { runQuery, runInsert } from '../db/database';
import { fetchProductDetails, searchProductOnStore } from './productExtractor';

export const scrapeNike = async () => {
  console.log('Starting Nike scraping...');

  const stores = await runQuery('SELECT id FROM stores WHERE name = ?', ['Nike']);

  if (stores.length === 0) {
    // Create store if not exists
    await runInsert('INSERT INTO stores (name, url, is_active) VALUES (?, ?, ?)', 
      ['Nike', 'https://www.nike.com', true]
    );
  }

  // Real products to search for
  const productSpecs = [
    { brand: 'Nike', model: 'Air Max 90' },
    { brand: 'Nike', model: 'Air Force 1' },
    { brand: 'Nike', model: 'React Infinity Run' }
  ];

  let processedCount = 0;

  for (const spec of productSpecs) {
    try {
      // Search for product on Nike
      const productUrl = await searchProductOnStore(
        'Nike',
        spec.brand,
        spec.model,
        'https://www.nike.com/search'
      );

      if (!productUrl) {
        console.log(`⚠ No product URL found for Nike ${spec.model}`);
        continue;
      }

      // Fetch actual product details from the URL
      const productDetails = await fetchProductDetails(productUrl);
      const productName = `${spec.brand} ${spec.model}`;

      // Get or create product
      let productResult: any = await runQuery('SELECT id FROM products WHERE name = ?', [productName]);

      let productId: number;
      if (productResult.length === 0) {
        productId = await runInsert(
          'INSERT INTO products (name, brand, model, image_url) VALUES (?, ?, ?, ?)',
          [productName, spec.brand, spec.model, productDetails.image_url || null]
        );
      } else {
        productId = productResult[0].id;
        // Update image if available
        if (productDetails.image_url) {
          await runQuery(
            'UPDATE products SET image_url = ? WHERE id = ?',
            [productDetails.image_url, productId]
          );
        }
      }

      // Update or insert listing with real product URL
      const existingListing = await runQuery(
        'SELECT id FROM listings WHERE product_id = ? AND store_name = ?',
        [productId, 'Nike']
      );

      const sizeString = productDetails.sizes ? productDetails.sizes.join(',') : '';
      const price = productDetails.price || 0;

      if (existingListing.length === 0) {
        await runInsert(
          `INSERT INTO listings (product_id, store_name, price, sizes, url, in_stock, last_checked_at) 
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
          [productId, 'Nike', price, sizeString, productDetails.product_url || productUrl, true]
        );
      } else {
        await runQuery(
          `UPDATE listings SET price = ?, sizes = ?, url = ?, last_checked_at = datetime('now') 
           WHERE id = ?`,
          [price, sizeString, productDetails.product_url || productUrl, existingListing[0].id]
        );
      }

      processedCount++;
      console.log(`✓ Nike ${spec.model} processed: ${productDetails.product_url}`);
    } catch (error) {
      console.error(`Error scraping Nike product ${spec.model}:`, error);
    }
  }

  return { store: 'Nike', productsProcessed: processedCount };
};
