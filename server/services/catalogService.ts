class CatalogService {
  private apiKey: string = process.env.CATALOG_API_KEY || '';
  private apiUrl: string = process.env.CATALOG_API_URL || 'https://api.catalog.example.com';

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async searchProducts(query: string): Promise<any[]> {
    if (!this.isConfigured()) {
      throw new Error('Catálogo no configurado. Configura CATALOG_API_KEY en server/.env');
    }

    try {
      // Simulación de búsqueda en catálogo externo
      // En producción, esto sería una llamada real a la API del catálogo
      const mockResults = [
        {
          id: 'CAT001',
          name: 'Coca-Cola 600ml',
          barcode: '7501000000001',
          price: 15.00,
          category: 'Bebidas',
          description: 'Refresco de cola 600ml',
        },
        {
          id: 'CAT002',
          name: 'Papas Fritas Lays 100g',
          barcode: '7501000000002',
          price: 12.50,
          category: 'Snacks',
          description: 'Papas fritas sabor original 100g',
        },
        {
          id: 'CAT003',
          name: 'Galletas María 200g',
          barcode: '7501000000003',
          price: 18.00,
          category: 'Galletas',
          description: 'Galletas tipo María 200g',
        },
      ];

      // Filtrar por query si se proporciona
      if (query) {
        const lowerQuery = query.toLowerCase();
        return mockResults.filter(p => 
          p.name.toLowerCase().includes(lowerQuery) ||
          p.barcode.includes(query) ||
          p.category.toLowerCase().includes(lowerQuery)
        );
      }

      return mockResults;
    } catch (err: any) {
      throw new Error('Error al buscar en catálogo: ' + err.message);
    }
  }

  async getProductByBarcode(barcode: string): Promise<any | null> {
    const results = await this.searchProducts(barcode);
    return results.find(p => p.barcode === barcode) || null;
  }

  mapToProductModel(catalogProduct: any): any {
    return {
      name: catalogProduct.name,
      barcode: catalogProduct.barcode,
      price: catalogProduct.price,
      stock: 0, // Por defecto 0, el usuario debe actualizar
      category_id: null, // Se mapeará según la categoría
      isBulk: false,
      unit: 'pieza',
      active: true,
    };
  }
}

export default new CatalogService();
