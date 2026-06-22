import bcrypt from 'bcryptjs';
import User from '../models/User';
import Category from '../models/Category';
import Product from '../models/Product';
export async function seedAdmin() {
    // Admin user
    const existing = await User.findOne({ where: { email: 'admin@pos.com' } });
    if (!existing) {
        const hashed = await bcrypt.hash('admin123', 10);
        await User.create({ name: 'Administrador', email: 'admin@pos.com', password: hashed, role: 'admin' });
        console.log('✅ Usuario admin creado — admin@pos.com / admin123');
    }
    // Default categories
    const catCount = await Category.count();
    if (catCount === 0) {
        await Category.bulkCreate([
            { name: 'Bebidas', color: '#3b82f6' },
            { name: 'Alimentos', color: '#10b981' },
            { name: 'Electrónica', color: '#8b5cf6' },
            { name: 'Limpieza', color: '#f59e0b' },
            { name: 'Otros', color: '#6b7280' },
        ]);
        console.log('✅ Categorías de ejemplo creadas');
    }
    // Sample products
    const prodCount = await Product.count();
    if (prodCount === 0) {
        const [beb, ali, elec] = await Category.findAll({ order: [['name', 'ASC']], limit: 3 });
        await Product.bulkCreate([
            { name: 'Agua 600ml', price: 15.00, stock: 100, minStock: 20, category_id: beb?.id },
            { name: 'Refresco 600ml', price: 20.00, stock: 80, minStock: 20, category_id: beb?.id },
            { name: 'Café Americano', price: 35.00, stock: 50, minStock: 10, category_id: beb?.id },
            { name: 'Sándwich de Jamón', price: 55.00, stock: 30, minStock: 5, category_id: ali?.id },
            { name: 'Papas Fritas', price: 25.00, stock: 60, minStock: 10, category_id: ali?.id },
            { name: 'Chocolate', price: 18.00, stock: 45, minStock: 10, category_id: ali?.id },
            { name: 'Auriculares Básicos', price: 199.00, stock: 15, minStock: 3, category_id: elec?.id },
            { name: 'Cable USB-C', price: 89.00, stock: 20, minStock: 5, category_id: elec?.id },
        ]);
        console.log('✅ Productos de ejemplo creados');
    }
}
