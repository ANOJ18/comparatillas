import { runQuery } from '../db/database';

// Imágenes de ejemplo para cada producto
const productImages: { [key: string]: string } = {
  'Nike Air Max 90': 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/b7d9211c-26e7-431a-ac24-b0540fb3c00f/air-force-1-07-zapatillas-CQNQCK.png',
  'Adidas Ultraboost 21': 'https://assets.adidas.com/images/w_600,f_auto,q_auto/36b94a77ddea4f5c8a63aeff0110e35d_9366/Zapatilla_Samba_OG_Blanco_B75806_01_standard.jpg',
  'New Balance 990v5': 'https://nb.scene7.com/is/image/NB/bb550wt1_nb_02_i?$pdpflexf2$&wid=440&hei=440',
  'Puma RS-X Sneaker': 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa/global/192326/01/sv01/fnd/PNA/fmt/png/RS-X-Sneaker',
  'Adidas Stan Smith': 'https://assets.adidas.com/images/w_600,f_auto,q_auto/8f36f56160934b2daddbaca400d5eac7_9366/Tenis_Stan_Smith_Blanco_M20325_01_standard.jpg',
  'Puma Suede Classic': 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa/global/365347/01/sv01/fnd/MEX/fmt/png/Puma-Suede-Classic-XXI',
  'Nike Air Force 1': 'https://static.nike.com/a/images/t_default/w_600,c_limit/w_600,c_limit,f_auto,q_auto,dpr_2/d2d5e19a-f1f4-41c5-8af8-77e960e97e19/image.jpg',
  'Adidas NMD R1': 'https://assets.adidas.com/images/w_600,f_auto,q_auto/5f93326faaec4b5ca73cacf10106e3a5_9366/Tenis_NMD_R1_Blanco_GZ2242_01_standard.jpg',
  'New Balance 574': 'https://nb.scene7.com/is/image/NB/ml574evb_nb_02_i?$pdpflexf2$&wid=440&hei=440',
  'Nike React Infinity Run': 'https://static.nike.com/a/images/t_default/w_600,c_limit,f_auto,q_auto,dpr_2/7cc2e3b8-8e5e-4d84-915f-09eca2e0f4bf/image.jpg'
};

export const updateProductImages = async () => {
  try {
    for (const [productName, imageUrl] of Object.entries(productImages)) {
      await runQuery(
        'UPDATE products SET image_url = ? WHERE name = ?',
        [imageUrl, productName]
      );
    }
    console.log('✓ Product images updated successfully');
  } catch (error) {
    console.error('Error updating product images:', error);
  }
};
