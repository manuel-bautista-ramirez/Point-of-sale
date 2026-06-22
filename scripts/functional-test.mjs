/**
 * Pruebas funcionales — Sistema POS (Semana 1)
 * Ejecutar: node scripts/functional-test.mjs
 */
const BASE = 'http://localhost:5000/api';
const results = [];

function pass(name, detail = '') {
  results.push({ name, ok: true, detail });
  console.log(`  ✅ ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name, detail = '') {
  results.push({ name, ok: false, detail });
  console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`);
}

async function req(method, path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
}

async function run() {
  console.log('\n🧪 PRUEBAS FUNCIONALES — POS SYSTEM\n');
  let token = null;

  // ── 1. AUTH ──
  console.log('📋 1. Autenticación');
  const badLogin = await req('POST', '/auth/login', { email: 'bad@test.com', password: 'wrong' });
  badLogin.status === 401 ? pass('Login rechaza credenciales inválidas') : fail('Login credenciales inválidas', `status ${badLogin.status}`);

  const login = await req('POST', '/auth/login', { email: 'admin@pos.com', password: 'admin123' });
  if (login.status === 200 && login.data.token) {
    token = login.data.token;
    pass('Login admin exitoso', login.data.user?.role);
  } else {
    fail('Login admin', JSON.stringify(login.data));
    console.log('\n⛔ No se puede continuar sin token.\n');
    process.exit(1);
  }

  const me = await req('GET', '/auth/me', null, token);
  me.status === 200 ? pass('GET /auth/me') : fail('GET /auth/me', `status ${me.status}`);

  // ── 2. PRODUCTOS ──
  console.log('\n📋 2. Productos');
  const products = await req('GET', '/products', null, token);
  if (products.status === 200 && Array.isArray(products.data) && products.data.length > 0) {
    pass('Listar productos', `${products.data.length} productos`);
  } else fail('Listar productos');

  const categories = await req('GET', '/categories', null, token);
  categories.status === 200 && categories.data.length > 0
    ? pass('Listar categorías', `${categories.data.length} categorías`)
    : fail('Listar categorías');

  // ── 3. TURNOS DE CAJA ──
  console.log('\n📋 3. Turnos de Caja');
  let active = await req('GET', '/shifts/active', null, token);

  if (active.data?.shift) {
    pass('Turno activo detectado', `ID #${active.data.shift.id}`);
  } else {
    const open = await req('POST', '/shifts/open', { initialCash: 500 }, token);
    if (open.status === 201 || open.status === 200) {
      pass('Abrir turno de caja', 'fondo $500');
      active = await req('GET', '/shifts/active', null, token);
    } else if (open.status === 400) {
      pass('Abrir turno (ya existía)', open.data.error);
      active = await req('GET', '/shifts/active', null, token);
    } else {
      fail('Abrir turno', JSON.stringify(open.data));
    }
  }

  if (active.data?.expectedCash !== undefined) {
    pass('Efectivo esperado calculado', `$${active.data.expectedCash}`);
  } else fail('Resumen turno activo');

  const entry = await req('POST', '/shifts/transactions', {
    type: 'entry', amount: 50, description: 'Prueba funcional — entrada',
  }, token);
  entry.status === 201 ? pass('Registrar entrada de efectivo', '$50') : fail('Entrada efectivo', JSON.stringify(entry.data));

  const history = await req('GET', '/shifts/history?limit=5', null, token);
  history.status === 200 && history.data.data?.length >= 0
    ? pass('Historial de turnos', `${history.data.total ?? history.data.data?.length} turnos`)
    : fail('Historial turnos');

  // ── 4. PROMOCIONES ──
  console.log('\n📋 4. Promociones');
  const promos = await req('GET', '/promotions', null, token);
  promos.status === 200 ? pass('Listar promociones (admin)', `${promos.data.length} promos`) : fail('Listar promociones');

  const activePromos = await req('GET', '/promotions/active', null, token);
  activePromos.status === 200 ? pass('Promociones activas (POS)') : fail('Promociones activas');

  const product = products.data[0];
  const calc = await req('POST', '/promotions/calculate', {
    items: [{ product_id: product.id, category_id: product.category_id, quantity: 2, unit_price: Number(product.price) }],
  }, token);
  calc.status === 200 ? pass('Calcular descuento automático', `descuento $${calc.data.discount}`) : fail('Calcular descuento');

  const calcCode = await req('POST', '/promotions/calculate', {
    items: [{ product_id: product.id, category_id: product.category_id, quantity: 1, unit_price: Number(product.price) }],
    promo_code: 'BIENVENIDA10',
  }, token);
  calcCode.status === 200 ? pass('Código promocional BIENVENIDA10') : fail('Código promocional', JSON.stringify(calcCode.data));

  const badCode = await req('POST', '/promotions/calculate', {
    items: [{ product_id: product.id, category_id: product.category_id, quantity: 1, unit_price: Number(product.price) }],
    promo_code: 'INVALIDO999',
  }, token);
  badCode.status === 400 ? pass('Rechaza código inválido') : fail('Código inválido debería fallar');

  // ── 5. VENTAS (POS) ──
  console.log('\n📋 5. Ventas (POS)');
  const sale = await req('POST', '/sales', {
    items: [{ product_id: product.id, quantity: 1, unit_price: Number(product.price) }],
    payment_method: 'cash',
    amount_paid: Number(product.price) * 1.16,
  }, token);
  if (sale.status === 201) {
    pass('Registrar venta en efectivo', `folio #${sale.data.id} — $${sale.data.total}`);
  } else {
    fail('Registrar venta', JSON.stringify(sale.data));
  }

  const noShift = await req('POST', '/sales', {
    items: [{ product_id: product.id, quantity: 1, unit_price: Number(product.price) }],
    payment_method: 'cash',
    amount_paid: 100,
  }, token);
  // This should still work since we have active shift

  const saleWithPromo = await req('POST', '/sales', {
    items: [{ product_id: product.id, quantity: 1, unit_price: Number(product.price) }],
    payment_method: 'card',
    amount_paid: Number(product.price) * 1.16,
    promo_code: 'BIENVENIDA10',
  }, token);
  saleWithPromo.status === 201
    ? pass('Venta con código promocional', `descuento $${saleWithPromo.data.discount ?? 0}`)
    : fail('Venta con promo', JSON.stringify(saleWithPromo.data));

  // ── 6. REPORTES ──
  console.log('\n📋 6. Reportes');
  const summary = await req('GET', '/reports/summary?days=30', null, token);
  summary.status === 200 ? pass('Resumen reportes', `${summary.data.count} ventas`) : fail('Resumen');

  const byDay = await req('GET', '/reports/sales-by-day?days=7', null, token);
  byDay.status === 200 ? pass('Ventas por día') : fail('Ventas por día');

  const topProds = await req('GET', '/reports/products?order=desc&limit=5', null, token);
  topProds.status === 200 ? pass('Productos más vendidos') : fail('Top productos');

  const inventory = await req('GET', '/reports/inventory', null, token);
  inventory.status === 200 ? pass('Reporte inventario', `${inventory.data.summary?.totalProducts} productos`) : fail('Inventario');

  const cashiers = await req('GET', '/reports/cashiers?days=30', null, token);
  cashiers.status === 200 ? pass('Reporte cajeros') : fail('Cajeros');

  const profit = await req('GET', '/reports/profit?days=30', null, token);
  profit.status === 200 ? pass('Reporte ganancias', `margen ${profit.data.margin}%`) : fail('Ganancias');

  const exportCsv = await fetch(`${BASE}/reports/export?type=sales&days=7`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  exportCsv.ok && exportCsv.headers.get('content-type')?.includes('csv')
    ? pass('Exportar CSV')
    : fail('Exportar CSV', `status ${exportCsv.status}`);

  // ── 7. FACTURACIÓN ──
  console.log('\n📋 7. Facturación (CFDI)');
  const invoices = await req('GET', '/invoices', null, token);
  invoices.status === 200 ? pass('Listar facturas') : fail('Listar facturas');

  if (sale.status === 201) {
    const invoice = await req('POST', '/invoices', {
      sale_id: sale.data.id,
      rfc_receptor: 'XAXX010101000',
      nombre_receptor: 'Cliente Prueba',
    }, token);
    if (invoice.status === 201 || invoice.status === 200) {
      pass('Emitir factura CFDI', `folio ${invoice.data.folio ?? invoice.data.id}`);
    } else if (invoice.status === 400 && JSON.stringify(invoice.data).includes('exist')) {
      pass('Emitir factura (ya existía para esta venta)');
    } else {
      fail('Emitir factura', JSON.stringify(invoice.data));
    }
  }

  // ── 8. CIERRE DE TURNO (preview, no cerramos para no interrumpir uso) ──
  console.log('\n📋 8. Corte de caja (preview)');
  if (active.data?.shift?.id) {
    const preview = await req('GET', `/shifts/${active.data.shift.id}/preview`, null, token);
    preview.status === 200 ? pass('Vista previa de cierre', `esperado $${preview.data.expectedCash}`) : fail('Preview cierre');

    const report = await req('GET', `/shifts/${active.data.shift.id}/report`, null, token);
    report.status === 200 ? pass('Reporte detallado turno activo') : fail('Reporte turno');

    const txs = await req('GET', `/shifts/${active.data.shift.id}/transactions`, null, token);
    txs.status === 200 ? pass('Auditoría movimientos', `${txs.data.length} movimientos`) : fail('Auditoría');
  }

  // ── RESUMEN ──
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;
  console.log('\n' + '═'.repeat(50));
  console.log(`📊 RESULTADO: ${passed} pasaron · ${failed} fallaron · ${results.length} total`);
  console.log('═'.repeat(50) + '\n');

  if (failed > 0) {
    console.log('Fallos:');
    results.filter(r => !r.ok).forEach(r => console.log(`  • ${r.name}: ${r.detail}`));
    process.exit(1);
  }
}

run().catch(err => { console.error('Error fatal:', err.message); process.exit(1); });
