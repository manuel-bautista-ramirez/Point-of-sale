import PaymentMethod from '../models/PaymentMethod';

export async function seedPaymentMethods() {
  const methods = [
    {
      name: 'Efectivo',
      type: 'cash',
      enabled: true,
    },
    {
      name: 'Tarjeta (Terminal)',
      type: 'card',
      enabled: false,
    },
    {
      name: 'Mercado Pago QR',
      type: 'mercado_pago_qr',
      enabled: false,
    },
    {
      name: 'Mercado Pago Link',
      type: 'mercado_pago_link',
      enabled: false,
    },
  ];

  for (const method of methods) {
    await PaymentMethod.findOrCreate({
      where: { type: method.type },
      defaults: method,
    });
  }

  console.log('✅ Métodos de pago inicializados');
}
