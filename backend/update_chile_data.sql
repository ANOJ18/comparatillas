-- Limpiar datos existentes
DELETE FROM listings;
DELETE FROM products;
DELETE FROM stores;

-- Insertar tiendas chilenas
INSERT INTO stores (name, url) VALUES
('Paris', 'https://www.paris.cl'),
('Falabella', 'https://www.falabella.com/falabella-cl'),
('Ripley', 'https://www.ripley.cl'),
('Jumbo', 'https://www.jumbo.cl');

-- Insertar productos reales de Chile
INSERT INTO products (name, brand, model, image_url, created_at, updated_at) VALUES
('Nike Air Force 1 Low', 'Nike', 'Air Force 1 07', 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/b7d9211c-26e7-431a-ac24-b0540fb3c00f/air-force-1-07-zapatillas-CQNQCK.png', datetime('now'), datetime('now')),
('Nike Air Max 90', 'Nike', 'Air Max 90', 'https://static.nike.com/a/images/t_default/w_600,c_limit/w_600,c_limit,f_auto,q_auto,dpr_2/d2d5e19a-f1f4-41c5-8af8-77e960e97e19/image.jpg', datetime('now'), datetime('now')),
('Adidas Stan Smith', 'Adid('Adidas Stan Smith', 'Adid('Adidas Stan Smith', 'Adid('Adidas Stan Smith', 'Adid('Adidas Stan Smith',eac7_9366/Tenis_Stan_Smith_Blanco_M20325_01_standard.jpg', datetime('now'), datetime('now')),
((((((((((((((((((((((((('Adid(((((((((((((((((((((((((tps://assets.((((((((((((((((((((((((('Adto,q_au((((((((((((((((((((((((('Adid(((((((((((((((((((((((mba_OG_Blanco_B75806_01_standard.jpg', datetime('now'), datetime('now')),
('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574eva_nb_02_i?$pdpflexf2$&wid=440&('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574eva_nb_02_i?$pdpflexf2$&wid=440&('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574eva_nserta('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574eva_nb_02_i?$pdpflexf2$&wid=440&('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml5,4('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574eva_nb_02_i?$pdpflexf2$&wid=440&('New Balance 574', 'New Balance', 'Fresh Foam 574', 'https://nb.scene7.com/is/image/NB/ml574'2026-01-14 10:00:00'),
(1, 'Ripley', 99990, '36,37,38,39,40,41,42,43,44,45,46', 'https://www.ripley.cl/p/tenis-nike-air-force', 1, '2026-01-14 10:00:00');

-- Nike Air Max 90
INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_namealINSERT INTO listings (product_id, store_name, price, sizes,INSERT INTO listings (product_id, store_name, price, sizes,INSERT INTOps://www.ripley.cl/p/adidas-stan-smith', 1, '2026-01-14 10:00:00');

-- Adidas Ultraboost 21
INSERT INTO listings (product_id, store_name, price, sizes, url, in_stock, last_checked_at) VALUES
(4, 'Paris', 149990, '36,37,38,39,40,41,42,43,44,45,46,47', 'https://www.paris.cl/p/tenis-adidas-ultraboost', 1, '2026-01-14 10:00:00'),
(4, 'Falabella', 154990, '36,37,38,39,40,41,42,43,44,45,46,47', 'https://www.falabella.com/falabella-cl/product/adidas-ultraboost', 1, '2026-01-14 10:00:00'),
(4, 'Ripley', 159990, '36,37,38,39,40,41,42,43,44,45,46,47', 'https://www.ripley.cl/p/adidas-ultraboost', 1, '2026-01-14 10:00:00');

-- New Balance 574
INSERT INTO listings (product_id, store_name, price, sizes, url, in_stock, last_checked_at) VALUES
(5, 'Paris', 109990, '35,36,37,38,39,40,41,42,43,44,45,46,47', 'https://www.paris.cl/p/tenis-new-balance-574', 1, '2026-01-14 10:00:00'),
(5, 'Falabella', 114990, '35,36,37,38,39,40,41,42,43,44,45,46,47', 'https://www.falabella.com/falabella-cl/product/new-balance-574', 1, '2026-01-14 10:00:00');

-- Puma RS-X
INSERT INTO listings (product_id, store_name, price, sizes, url, in_stock, last_checked_at) VALUES
(6, 'Paris', 99990, '36,37,38,39,40,41,42,43,44,45,46', 'https://www.paris.cl/p/tenis-puma-rs-x', 1, '2026-01-14 10:00:00'),
(6, 'Falabella', 104990, '36,37,38,39,40,41,42,43,44,45,46', 'https://www.falabella.com/falabella-cl/product/puma-rs-x', 1, '2026-01-14 10:00:00');
