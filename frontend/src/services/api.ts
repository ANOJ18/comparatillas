import axios from 'axios';
import { searchWithApify, type ApifySearchResponse } from './apifySearch';

// Use the proxy configured in vite.config.ts or fall back to /api
const API_BASE = '/api';

/**
 * Busca productos usando Apify (recomendado)
 * Retorna datos REALES sin inventar links o imágenes
 */
export const searchProducts = async (query: string): Promise<ApifySearchResponse> => {
  try {
    return await searchWithApify(query, 'CL');
  } catch (error) {
    console.error('Apify search error:', error);
    throw error;
  }
};

/**
 * Fallback a búsqueda local (para compatibilidad)
 */
export const searchProductsLocal = async (query: string) => {
  try {
    const response = await axios.get(`${API_BASE}/search`, {
      params: { q: query }
    });
    return response.data;
  } catch (error) {
    console.error('Local search error:', error);
    throw error;
  }
};

export const getProduct = async (productId: number) => {
  try {
    const response = await axios.get(`${API_BASE}/search/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Get product error:', error);
    throw error;
  }
};

export const getStores = async () => {
  try {
    const response = await axios.get(`${API_BASE}/stores`);
    return response.data;
  } catch (error) {
    console.error('Get stores error:', error);
    throw error;
  }
};

export const triggerScraping = async () => {
  try {
    const response = await axios.post(`${API_BASE}/scrape/trigger`);
    return response.data;
  } catch (error) {
    console.error('Scraping trigger error:', error);
    throw error;
  }
};
