import { runQuery, runInsert } from '../db/database';
import { fetchProductDetails, searchProductOnStore } from './productExtractor';

export const scrapePuma = async () => {
  console.log('Starting Puma scraping...');

  const stores = await runQuery('SELECT id FROM stores WHERE name = ?', ['Puma']);

  if (stores.length === 0) {
    await runInsert('INSERT INTO stores (name, url, is_active) VALUES (?, ?, ?)', 
      ['Puma', 'https://www.puma.com', true]
    );
  }

  const productSpecs = [
    { brand: 'Puma', model: 'RS-X' },
    { brand: 'Puma', model: 'Suede Classic' }
  ];

  let processedCount = 0;

  for (const spec of productSpecs) {
    try {
      const productUrl = await searchProductOnStore(
        'Puma',
        spec.brand,
        spec.model,
        'https://www.puma.com/search'
      );

      if (!productUrl) {
        console.log(`⚠ No product URL found for Puma ${spec.model}`);
        continue;
      }

      const productDetails = await fetchProductDetails(productUrl);
      const productName = `${spec.brand} ${spec.model}`;

      let productResult: any = await runQuery('SELECT id FROM products WHERE name = ?', [productName]);

      let productId: number;
      if (productResult.length === 0) {
        productId = await runInsert(
          'INSERT INTO products (name, brand, model, image_url) VALUES (?, ?, ?, ?)',
          [productName, spec.brand, spec.model, productDetails.image_url || null]
        );
      } else {
        productId = productResult[0].id;
        if (productDetails.image_url) {
          await runQuery(
            'UPDATE products SET image_url = ? WHERE id = ?',
            [productDetails.image_url, productId]
          );
        }
      }

      const existingListing = await runQuery(
        'SELECT id FROM listings WHERE product_id = ? AND store_name = ?',
        [productId, 'Puma']
      );

      const sizeString = productDetails.sizes ? productDetails.sizes.join(',') : '';
      const price = productDetails.price || 0;

      if (existingListing.length === 0) {
        await runInsert(
          `INSERT INTO listings (product_id, store_name, price, sizes, url, in_stock, last_checked_at) 
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
          [productId, 'Puma', price, sizeString, productDetails.product_url || productUrl, true]
        );
      } else {
        await runQuery(
          `UPDATE listings SET price = ?, sizes = ?, url = ?, last_checked_at = datetime('now') 
           WHERE id = ?`,
          [price, sizeString, productDetails.product_url || productUrl, existingListing[0].id]
        );
      }

      processedCount++;
      console.log(`✓ Puma ${spec.model} processed: ${productDetails.product_url}`);
    } catch (error) {
      console.error(`Error scraping Puma product ${spec.model}:`, error);
    }
  }

  return { store: 'Puma', productsProcessed: processedCount };
};
