import Category from '../models/Category';
import Product from '../models/Product';

export const seedCatalog = async () => {
  try {
    // Verificar si ya hay categorías
    const categoryCount = await Category.count();
    if (categoryCount > 0) {
      console.log('ℹ️  Catálogo ya existe, omitiendo seed');
      return;
    }

    console.log('🌱 Iniciando seed de catálogo...');

    // Crear categorías
    const categories = await Category.bulkCreate([
      { name: 'Bebidas', color: '#ef4444' },
      { name: 'Snacks', color: '#f97316' },
      { name: 'Lácteos', color: '#eab308' },
      { name: 'Panadería', color: '#84cc16' },
      { name: 'Carnes', color: '#22c55e' },
      { name: 'Verduras', color: '#10b981' },
      { name: 'Limpieza', color: '#06b6d4' },
      { name: 'Higiene', color: '#3b82f6' },
      { name: 'Electrónica', color: '#8b5cf6' },
      { name: 'Otros', color: '#6366f1' },
    ]);

    console.log(`✅ ${categories.length} categorías creadas`);

    // Crear productos
    const products = await Product.bulkCreate([
      // Bebidas
      { name: 'Coca-Cola 600ml', price: 15.00, stock: 100, category_id: categories[0].id, barcode: '7501000000001' },
      { name: 'Coca-Cola 2L', price: 28.00, stock: 50, category_id: categories[0].id, barcode: '7501000000002' },
      { name: 'Pepsi 600ml', price: 14.00, stock: 80, category_id: categories[0].id, barcode: '7501000000003' },
      { name: 'Pepsi 2L', price: 26.00, stock: 45, category_id: categories[0].id, barcode: '7501000000004' },
      { name: 'Agua 600ml', price: 10.00, stock: 150, category_id: categories[0].id, barcode: '7501000000005' },
      { name: 'Agua 1L', price: 15.00, stock: 100, category_id: categories[0].id, barcode: '7501000000006' },
      { name: 'Jugo de Naranja 1L', price: 22.00, stock: 60, category_id: categories[0].id, barcode: '7501000000007' },
      { name: 'Jugo de Manzana 1L', price: 22.00, stock: 60, category_id: categories[0].id, barcode: '7501000000008' },
      
      // Snacks
      { name: 'Papas Fritas 100g', price: 12.00, stock: 200, category_id: categories[1].id, barcode: '7501000000011' },
      { name: 'Papas Fritas 200g', price: 22.00, stock: 150, category_id: categories[1].id, barcode: '7501000000012' },
      { name: 'Churros 100g', price: 10.00, stock: 180, category_id: categories[1].id, barcode: '7501000000013' },
      { name: 'Galletas 100g', price: 15.00, stock: 120, category_id: categories[1].id, barcode: '7501000000014' },
      { name: 'Galletas 200g', price: 28.00, stock: 80, category_id: categories[1].id, barcode: '7501000000015' },
      { name: 'Palomitas de Maíz', price: 18.00, stock: 100, category_id: categories[1].id, barcode: '7501000000016' },
      
      // Lácteos
      { name: 'Leche 1L', price: 22.00, stock: 80, category_id: categories[2].id, barcode: '7501000000021' },
      { name: 'Leche 1.5L', price: 32.00, stock: 60, category_id: categories[2].id, barcode: '7501000000022' },
      { name: 'Yogurt 200g', price: 15.00, stock: 100, category_id: categories[2].id, barcode: '7501000000023' },
      { name: 'Queso 200g', price: 45.00, stock: 50, category_id: categories[2].id, barcode: '7501000000024' },
      { name: 'Mantequilla 200g', price: 38.00, stock: 60, category_id: categories[2].id, barcode: '7501000000025' },
      
      // Panadería
      { name: 'Pan Blanco 500g', price: 18.00, stock: 100, category_id: categories[3].id, barcode: '7501000000031' },
      { name: 'Pan Integral 500g', price: 22.00, stock: 80, category_id: categories[3].id, barcode: '7501000000032' },
      { name: 'Pan Dulce 100g', price: 8.00, stock: 150, category_id: categories[3].id, barcode: '7501000000033' },
      { name: 'Galletas de Pan 100g', price: 12.00, stock: 120, category_id: categories[3].id, barcode: '7501000000034' },
      { name: 'Croissant', price: 15.00, stock: 80, category_id: categories[3].id, barcode: '7501000000035' },
      
      // Carnes
      { name: 'Pollo 1kg', price: 85.00, stock: 40, category_id: categories[4].id, barcode: '7501000000041' },
      { name: 'Res 1kg', price: 120.00, stock: 30, category_id: categories[4].id, barcode: '7501000000042' },
      { name: 'Cerdo 1kg', price: 95.00, stock: 35, category_id: categories[4].id, barcode: '7501000000043' },
      { name: 'Jamón 200g', price: 45.00, stock: 60, category_id: categories[4].id, barcode: '7501000000044' },
      { name: 'Salchichas 200g', price: 35.00, stock: 70, category_id: categories[4].id, barcode: '7501000000045' },
      
      // Verduras
      { name: 'Tomate 1kg', price: 25.00, stock: 50, category_id: categories[5].id, barcode: '7501000000051' },
      { name: 'Cebolla 1kg', price: 18.00, stock: 60, category_id: categories[5].id, barcode: '7501000000052' },
      { name: 'Papa 1kg', price: 15.00, stock: 80, category_id: categories[5].id, barcode: '7501000000053' },
      { name: 'Zanahoria 1kg', price: 20.00, stock: 55, category_id: categories[5].id, barcode: '7501000000054' },
      { name: 'Lechuga 1pc', price: 12.00, stock: 70, category_id: categories[5].id, barcode: '7501000000055' },
      { name: 'Manzana 1kg', price: 35.00, stock: 45, category_id: categories[5].id, barcode: '7501000000056' },
      { name: 'Plátano 1kg', price: 22.00, stock: 55, category_id: categories[5].id, barcode: '7501000000057' },
      
      // Limpieza
      { name: 'Detergente 1L', price: 35.00, stock: 60, category_id: categories[6].id, barcode: '7501000000061' },
      { name: 'Jabón de Trastes 500g', price: 25.00, stock: 80, category_id: categories[6].id, barcode: '7501000000062' },
      { name: 'Cloro 1L', price: 30.00, stock: 70, category_id: categories[6].id, barcode: '7501000000063' },
      { name: 'Desinfectante 1L', price: 45.00, stock: 50, category_id: categories[6].id, barcode: '7501000000064' },
      { name: 'Escoba', price: 55.00, stock: 40, category_id: categories[6].id, barcode: '7501000000065' },
      
      // Higiene
      { name: 'Shampoo 400ml', price: 45.00, stock: 60, category_id: categories[7].id, barcode: '7501000000071' },
      { name: 'Acondicionador 400ml', price: 45.00, stock: 60, category_id: categories[7].id, barcode: '7501000000072' },
      { name: 'Jabón Personal 100g', price: 15.00, stock: 100, category_id: categories[7].id, barcode: '7501000000073' },
      { name: 'Pasta Dental 100g', price: 25.00, stock: 80, category_id: categories[7].id, barcode: '7501000000074' },
      { name: 'Cepillo Dental', price: 18.00, stock: 90, category_id: categories[7].id, barcode: '7501000000075' },
      
      // Electrónica
      { name: 'Pilas AA (4pc)', price: 45.00, stock: 50, category_id: categories[8].id, barcode: '7501000000081' },
      { name: 'Pilas AAA (4pc)', price: 40.00, stock: 50, category_id: categories[8].id, barcode: '7501000000082' },
      { name: 'Cargador USB', price: 85.00, stock: 30, category_id: categories[8].id, barcode: '7501000000083' },
      { name: 'Cable USB-C', price: 55.00, stock: 40, category_id: categories[8].id, barcode: '7501000000084' },
      { name: 'Audífonos', price: 120.00, stock: 25, category_id: categories[8].id, barcode: '7501000000085' },
    ]);

    console.log(`✅ ${products.length} productos creados`);
    console.log('🌱 Seed de catálogo completado exitosamente');
  } catch (error) {
    console.error('❌ Error en seed de catálogo:', error);
    throw error;
  }
};
