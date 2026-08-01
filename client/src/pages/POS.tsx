import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Plus, Minus, Trash2,
  ShoppingCart, CreditCard, Banknote, CheckCircle, Tag, X, AlertTriangle, Printer,
} from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import './POS.css';

interface Product {
  id:          number;
  name:        string;
  price:       number;
  stock:       number;
  category_id: number | null;
  location_id: number | null;
  category:    { name: string; color: string } | null;
  isBulk:      boolean;
  unit:        string;
}

interface Category { id: number; name: string; color: string; }

interface Location {
  id: number;
  name: string;
  is_active: boolean;
}

interface PaymentMethod {
  id: number;
  name: string;
  type: 'cash' | 'card' | 'mercado_pago_qr' | 'mercado_pago_link';
  enabled: boolean;
}

interface AppliedPromotion { id: number; name: string; amount: number; type: string; }

interface DiscountInfo {
  subtotal:           number;
  discount:           number;
  discountedSubtotal: number;
  appliedPromotions:  AppliedPromotion[];
}

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

export default function POS() {
  const [products,   setProducts]   = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search,     setSearch]     = useState('');
  const [catFilter,  setCatFilter]  = useState<number | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [payMethod,  setPayMethod]  = useState<number | null>(null);
  const [amountPaid, setAmountPaid] = useState('');
  const [checkout,   setCheckout]   = useState(false);
  const [success,    setSuccess]    = useState(false);
  const [ticket,     setTicket]     = useState<any>(null);
  const [loading,    setLoading]    = useState(false);
  const [promoCode,  setPromoCode]  = useState('');
  const [appliedCode,setAppliedCode]= useState('');
  const [discount,   setDiscount]   = useState<DiscountInfo | null>(null);
  const [promoError, setPromoError] = useState('');
  const [hasShift,     setHasShift]     = useState<boolean | null>(null);
  const [customers,    setCustomers]    = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<number | null>(null);
  const [bulkModal,    setBulkModal]    = useState<{ product: Product; callback: (qty: number) => void } | null>(null);
  const [bulkQty,      setBulkQty]      = useState('');
  const [bulkByAmount, setBulkByAmount] = useState(false);

  const { items, addItem, removeItem, setQty, clear, subtotal, tax, total, count } = useCart();

  const fetchDiscounts = useCallback(async (code?: string) => {
    if (items.length === 0) {
      setDiscount(null);
      return;
    }
    try {
      const productMap = new Map(products.map(p => [p.id, p.category_id]));
      const { data } = await api.post('/promotions/calculate', {
        items: items.map(i => ({
          product_id:  i.id,
          category_id: productMap.get(i.id) ?? null,
          quantity:    i.quantity,
          unit_price:  i.price,
        })),
        promo_code: code ?? (appliedCode || undefined),
      });
      setDiscount(data);
      setPromoError('');
    } catch (err: any) {
      if (code) setPromoError(err.response?.data?.error ?? 'Código inválido');
      else setDiscount(null);
    }
  }, [items, products, appliedCode]);

  useEffect(() => {
    api.get('/products').then(r => setProducts(r.data));
    api.get('/categories').then(r => setCategories(r.data));
    api.get('/shifts/active').then(r => setHasShift(!!r.data?.shift)).catch(() => setHasShift(false));
    api.get('/payment-methods').then(r => {
      const enabled = r.data.filter((m: PaymentMethod) => m.enabled);
      setPaymentMethods(enabled);
      if (enabled.length > 0) {
        setPayMethod(enabled[0].id);
      }
    }).catch(() => setPaymentMethods([]));
    api.get('/locations').then(r => {
      const active = r.data.filter((l: Location) => l.is_active);
      setLocations(active);
      if (active.length > 0) {
        setSelectedLocation(active[0].id);
      }
    }).catch(() => setLocations([]));
    api.get('/customers').then(r => setCustomers(r.data)).catch(() => setCustomers([]));
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      setDiscount(null);
      return;
    }
    
    if (!appliedCode) {
      fetchDiscounts();
    } else {
      fetchDiscounts(appliedCode);
    }
  }, [items, appliedCode, fetchDiscounts]);

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter ? p.category_id === catFilter : true;
    const matchLocation = selectedLocation ? (p.location_id === null || p.location_id === selectedLocation) : true;
    return matchSearch && matchCat && matchLocation && p.stock > 0;
  }) as any[];

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || items.length === 0) return;
    const code = promoCode.trim().toUpperCase();
    try {
      const productMap = new Map(products.map(p => [p.id, p.category_id]));
      const { data } = await api.post('/promotions/calculate', {
        items: items.map(i => ({
          product_id:  i.id,
          category_id: productMap.get(i.id) ?? null,
          quantity:    i.quantity,
          unit_price:  i.price,
        })),
        promo_code: code,
      });
      setDiscount(data);
      setAppliedCode(code);
      setPromoError('');
    } catch (err: any) {
      setPromoError(err.response?.data?.error ?? 'Código inválido');
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setAppliedCode('');
    setPromoError('');
  };

  const effectiveSubtotal = discount?.discountedSubtotal ?? subtotal;
  const effectiveDiscount = discount?.discount ?? 0;
  const effectiveTax      = parseFloat((effectiveSubtotal * 0.16).toFixed(2));
  const effectiveTotal    = parseFloat((effectiveSubtotal + effectiveTax).toFixed(2));

  const handleCheckout = async () => {
    if (items.length === 0) return;
    if (!payMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    const selectedMethod = paymentMethods.find(m => m.id === payMethod);
    if (!selectedMethod) {
      alert('Método de pago no válido');
      return;
    }

    setLoading(true);

    try {
      // Procesar según tipo de método de pago
      if (selectedMethod.type === 'mercado_pago_qr') {
        // Generar QR de pago
        const { data } = await api.post('/payments/create-qr', {
          amount: effectiveTotal,
          description: 'Venta POS',
          saleId: Date.now(),
        });
        // Mostrar QR en modal
        setTicket({ ...data, type: 'qr', amount: effectiveTotal });
        setSuccess(true);
        return;
      }

      if (selectedMethod.type === 'mercado_pago_link') {
        // Generar link de pago
        const { data } = await api.post('/payments/create', {
          items: items.map(i => ({
            title: i.name,
            unit_price: i.price,
            quantity: i.quantity,
          })),
          saleId: Date.now(),
        });
        if (data.init_point) {
          window.open(data.init_point, '_blank');
          setTicket({ ...data, type: 'link', amount: effectiveTotal });
          setSuccess(true);
          return;
        }
      }

      // Efectivo y tarjeta (proceso normal)
      const { data } = await api.post('/sales', {
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity, unit_price: i.price })),
        payment_method: selectedMethod.type,
        amount_paid: parseFloat(amountPaid) || effectiveTotal,
        promo_code: appliedCode || undefined,
        customer_id: selectedCustomer || undefined,
      });
      setTicket(data);
      setSuccess(true);
      clear();
      handleRemovePromo();
      setSelectedCustomer(null);
      // Refresh products stock
      api.get('/products').then(r => setProducts(r.data));
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al procesar venta');
    } finally {
      setLoading(false);
      setCheckout(false);
    }
  };

  const change = amountPaid ? parseFloat(amountPaid) - effectiveTotal : 0;

  const handleBulkProduct = (product: Product) => {
    setBulkModal({ product, callback: (qty: number) => {
      addItem({ id: product.id, name: product.name, price: product.price, stock: product.stock, isBulk: product.isBulk, unit: product.unit });
      setQty(product.id, qty);
    }});
    setBulkQty('');
    setBulkByAmount(false);
  };

  const handleBulkConfirm = () => {
    if (!bulkModal) return;
    
    let qty: number;
    if (bulkByAmount) {
      const amount = parseFloat(bulkQty);
      if (!amount || amount <= 0) {
        alert('Monto inválido');
        return;
      }
      qty = amount / bulkModal.product.price;
    } else {
      qty = parseFloat(bulkQty);
      if (!qty || qty <= 0) {
        alert('Cantidad inválida');
        return;
      }
    }
    
    bulkModal.callback(qty);
    setBulkModal(null);
  };

  const handlePrintTicket = () => {
    if (!ticket) return;
    
    const ticketId = ticket.id ?? 'N/A';
    const ticketDate = ticket.createdAt ? new Date(ticket.createdAt).toLocaleString('es-MX') : new Date().toLocaleString('es-MX');
    const ticketItems = Array.isArray(ticket.items) ? ticket.items : [];
    const ticketSubtotal = ticket.subtotal ?? 0;
    const ticketDiscount = ticket.discount ?? 0;
    const ticketTax = ticket.tax ?? 0;
    const ticketTotal = ticket.total ?? 0;
    const ticketChange = ticket.change ?? 0;
    const ticketPaymentMethod = ticket.payment_method ?? 'N/A';

    // Crear elemento oculto para impresión
    const printContent = `
      <div style="font-family: Arial, sans-serif; width: 80mm; margin: 0; padding: 10px;">
        <div style="text-align: center; border-bottom: 2px dashed #000; padding-bottom: 10px; margin-bottom: 10px;">
          <h2 style="margin: 0; font-size: 16px;">POS System</h2>
          <p style="margin: 2px 0; font-size: 12px;">Ticket de Venta</p>
          <p style="margin: 2px 0; font-size: 12px;">Folio: #${ticketId}</p>
          <p style="margin: 2px 0; font-size: 12px;">Fecha: ${ticketDate}</p>
        </div>
        
        <div style="border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px;">
          ${ticketItems.map((item: any) => `
            <div style="margin: 6px 0; border-bottom: 1px solid #ccc;">
              <div style="font-weight: bold; font-size: 12px;">${item.name ?? 'Producto'}</div>
              <div style="display: flex; justify-content: space-between; font-size: 11px;">
                <span>${item.quantity ?? 1} x ${fmt(item.unit_price ?? 0)}</span>
                <span>${fmt((item.quantity ?? 1) * (item.unit_price ?? 0))}</span>
              </div>
            </div>
          `).join('')}
        </div>
        
        <div style="border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0;">
            <span>Subtotal</span>
            <span>${fmt(ticketSubtotal)}</span>
          </div>
          ${ticketDiscount > 0 ? `
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; color: #4ade80;">
              <span>Descuento</span>
              <span>-${fmt(ticketDiscount)}</span>
            </div>
          ` : ''}
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0;">
            <span>IVA (16%)</span>
            <span>${fmt(ticketTax)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin: 8px 0 4px 0; padding-top: 8px; border-top: 1px solid #000;">
            <span>Total</span>
            <span>${fmt(ticketTotal)}</span>
          </div>
          ${ticketChange > 0 ? `
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; color: var(--accent); font-weight: 600;">
              <span>Cambio</span>
              <span>${fmt(ticketChange)}</span>
            </div>
          ` : ''}
        </div>
        
        <div style="text-align: center; padding-top: 8px;">
          <p style="margin: 4px 0; font-size: 12px;">Método de pago: ${ticketPaymentMethod}</p>
          <p style="margin: 4px 0; font-size: 12px;">¡Gracias por su compra!</p>
        </div>
      </div>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
    }
  };

  return (
    <div className="pos-outer">
      {hasShift === false && (
        <div className="pos-shift-banner">
          <AlertTriangle size={16} />
          <span>No tienes caja abierta. Debes abrir turno antes de vender.</span>
          <Link to="/shifts" className="pos-shift-link">Abrir caja →</Link>
        </div>
      )}
    <div className="pos-layout">
      <div className="pos-products">
        {/* Search */}
        <div className="pos-search-bar">
          <div className="input-with-icon" style={{ flex: 1 }}>
            <Search size={16} className="input-icon" />
            <input
              id="pos-search"
              className="input" type="text"
              placeholder="Buscar producto..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          {locations.length > 1 && (
            <select
              className="input"
              value={selectedLocation || ''}
              onChange={e => setSelectedLocation(e.target.value ? Number(e.target.value) : null)}
              style={{ width: '200px' }}
            >
              <option value="">Todas las ubicaciones</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>{loc.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* Category filters */}
        <div className="pos-cats">
          <button
            className={`pos-cat-btn ${catFilter === null ? 'active' : ''}`}
            onClick={() => setCatFilter(null)}
          >Todos</button>
          {categories.map(c => (
            <button
              key={c.id}
              className={`pos-cat-btn ${catFilter === c.id ? 'active' : ''}`}
              style={{ '--cat-color': c.color } as any}
              onClick={() => setCatFilter(catFilter === c.id ? null : c.id)}
            >{c.name}</button>
          ))}
        </div>

        {/* Product grid */}
        <div className="pos-grid">
          {filtered.map((p: Product) => (
            <button
              key={p.id}
              className="pos-product-card"
              onClick={() => p.isBulk ? handleBulkProduct(p) : addItem({ id: p.id, name: p.name, price: p.price, stock: p.stock, isBulk: p.isBulk, unit: p.unit })}
            >
              <div className="pos-product-cat" style={{ background: p.category?.color ?? '#6366f1' }}>
                {p.category?.name ?? 'Sin categoría'}
              </div>
              <p className="pos-product-name">{p.name}</p>
              <p className="pos-product-price">{fmt(p.price)} / {p.isBulk ? p.unit : 'unidad'}</p>
              <p className="pos-product-stock">Stock: {p.stock} {p.isBulk ? p.unit : 'unidades'}</p>
              {p.isBulk && <span className="pos-bulk-badge">A granel</span>}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="pos-empty">No se encontraron productos</div>
          )}
        </div>
      </div>

      {/* ── Cart Panel ── */}
      <div className="pos-cart">
        <div className="pos-cart-header">
          <ShoppingCart size={18} />
          <span>Carrito</span>
          {count > 0 && <span className="pos-cart-count">{count}</span>}
        </div>

        <div className="pos-cart-items">
          {items.length === 0 && (
            <div className="pos-cart-empty">
              <ShoppingCart size={40} opacity={.2} />
              <p>Agrega productos al carrito</p>
            </div>
          )}
          {items.map(item => (
            <div className="pos-cart-item" key={item.id}>
              <div className="pos-cart-item-info">
                <p className="pos-cart-item-name">{item.name}</p>
                <p className="pos-cart-item-price">{fmt(item.price)} / {item.isBulk ? item.unit : 'unidad'}</p>
              </div>
              <div className="pos-cart-item-qty">
                <button className="qty-btn" onClick={() => item.quantity <= (item.isBulk ? 0.1 : 1) ? removeItem(item.id) : setQty(item.id, item.quantity - (item.isBulk ? 0.1 : 1))}>
                  <Minus size={12} />
                </button>
                <span>{item.isBulk ? item.quantity.toFixed(2) : item.quantity} {item.isBulk ? item.unit : ''}</span>
                <button className="qty-btn" onClick={() => setQty(item.id, item.quantity + (item.isBulk ? 0.1 : 1))}>
                  <Plus size={12} />
                </button>
              </div>
              <div className="pos-cart-item-total">
                <p>{fmt(item.price * item.quantity)}</p>
                <button className="pos-cart-remove" onClick={() => removeItem(item.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Customer selection */}
        <div className="pos-customer-section">
          <label className="pos-section-label">Cliente (opcional)</label>
          <select
            className="input"
            value={selectedCustomer || ''}
            onChange={e => setSelectedCustomer(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Venta de mostrador</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
            ))}
          </select>
        </div>

        {/* Promo code */}
        <div className="pos-promo-section">
          {appliedCode ? (
            <div className="pos-promo-applied">
              <Tag size={14} />
              <span>{appliedCode}</span>
              <span className="pos-promo-savings">-{fmt(effectiveDiscount)}</span>
              <button className="pos-promo-remove" onClick={handleRemovePromo}><X size={14} /></button>
            </div>
          ) : (
            <div className="pos-promo-input">
              <input
                className="input"
                placeholder="Código promocional"
                value={promoCode}
                onChange={e => { setPromoCode(e.target.value.toUpperCase()); setPromoError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleApplyPromo()}
              />
              <button className="btn btn-ghost btn-sm" onClick={handleApplyPromo}>Aplicar</button>
            </div>
          )}
          {promoError && <p className="pos-promo-error">{promoError}</p>}
          {discount && discount.appliedPromotions.length > 0 && !appliedCode && (
            <div className="pos-auto-promos">
              {discount.appliedPromotions.map(p => (
                <span key={p.id} className="pos-auto-promo-tag">{p.name} (-{fmt(p.amount)})</span>
              ))}
            </div>
          )}
        </div>

        {/* Totals */}
        <div className="pos-totals">
          <div className="pos-total-row"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
          {effectiveDiscount > 0 && (
            <div className="pos-total-row discount"><span>Descuento</span><span>-{fmt(effectiveDiscount)}</span></div>
          )}
          <div className="pos-total-row"><span>IVA (16%)</span><span>{fmt(effectiveTax)}</span></div>
          <div className="pos-total-row total"><span>Total</span><span>{fmt(effectiveTotal)}</span></div>
        </div>

        <button
          id="pos-checkout-btn"
          className="btn btn-primary btn-lg"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => setCheckout(true)}
          disabled={items.length === 0}
        >
          Cobrar {items.length > 0 ? fmt(effectiveTotal) : ''}
        </button>
      </div>

      {/* ── Checkout Modal ── */}
      {checkout && (
        <div className="modal-overlay" onClick={() => setCheckout(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Confirmar cobro</h2>
            <div className="pos-total-row total mb-6" style={{ fontSize: '1.4rem' }}>
              <span>Total</span><span>{fmt(effectiveTotal)}</span>
            </div>

            {/* Payment method */}
            <div className="pos-pay-methods">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  className={`pos-pay-btn ${payMethod === method.id ? 'active' : ''}`}
                  onClick={() => setPayMethod(method.id)}
                >
                  {method.type === 'cash' && <Banknote size={18} />}
                  {method.type === 'card' && <CreditCard size={18} />}
                  {(method.type === 'mercado_pago_qr' || method.type === 'mercado_pago_link') && <CreditCard size={18} />}
                  {method.name}
                </button>
              ))}
            </div>

            {paymentMethods.find(m => m.id === payMethod)?.type === 'cash' && (
              <div className="input-group mt-4">
                <label className="input-label">Monto recibido</label>
                <input
                  id="amount-paid"
                  className="input" type="number" step="0.01" min={effectiveTotal}
                  value={amountPaid}
                  onChange={e => setAmountPaid(e.target.value)}
                  placeholder={fmt(effectiveTotal)}
                />
                {parseFloat(amountPaid) >= effectiveTotal && (
                  <p style={{ color: 'var(--success)', fontSize: '.85rem', marginTop: 6 }}>
                    Cambio: {fmt(change)}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setCheckout(false)}>
                Cancelar
              </button>
              <button
                id="pos-confirm-btn"
                className="btn btn-success" style={{ flex: 2, justifyContent: 'center' }}
                onClick={handleCheckout} disabled={loading}
              >
                {loading ? <span className="spinner" /> : <><CheckCircle size={16} /> Confirmar venta</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Success Modal ── */}
      {success && ticket && (
        <div className="modal-overlay" onClick={() => setSuccess(false)}>
          <div className="modal pos-ticket-simple" onClick={e => e.stopPropagation()}>
            <div className="pos-ticket-icon"><CheckCircle size={48} color="var(--success)" /></div>
            <h2 className="modal-title" style={{ textAlign: 'center' }}>¡Venta registrada!</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 20 }}>
              Folio #{ticket.id} - Total: {fmt(ticket.total)}
            </p>
            
            <div className="pos-ticket-actions">
              <button
                className="btn btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  handlePrintTicket();
                  setTimeout(() => {
                    setSuccess(false);
                    setTicket(null);
                    setAmountPaid('');
                  }, 1000);
                }}
              >
                <Printer size={16} /> Imprimir
              </button>
              <button
                className="btn btn-primary" 
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setSuccess(false); setTicket(null); setAmountPaid(''); }}
              >No imprimir</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
