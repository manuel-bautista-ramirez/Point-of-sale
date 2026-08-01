interface PaymentPreference {
  title: string;
  unit_price: number;
  quantity: number;
}

interface PaymentResponse {
  id: string;
  status: string;
  status_detail: string;
  transaction_amount: number;
  date_approved: string;
  payment_method_id: string;
  payment_type_id: string;
}

interface QRResponse {
  qr_data: string;
  in_store_order_id: string;
}

class MercadoPagoService {
  private accessToken: string | null = null;
  private baseURL = 'https://api.mercadopago.com';

  constructor() {
    this.accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN || null;
    if (!this.accessToken) {
      console.warn('⚠️ MERCADO_PAGO_ACCESS_TOKEN no configurado');
    }
  }

  private getHeaders() {
    if (!this.accessToken) {
      throw new Error('MERCADO_PAGO_ACCESS_TOKEN no configurado. La funcionalidad de pagos MercadoPago no está disponible.');
    }
    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  isConfigured(): boolean {
    return this.accessToken !== null;
  }

  async createPreference(items: PaymentPreference[], externalReference: string) {
    try {
      const response = await fetch(`${this.baseURL}/checkout/preferences`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          items: items.map(item => ({
            title: item.title,
            unit_price: item.unit_price,
            quantity: item.quantity,
            currency_id: 'MXN',
          })),
          back_urls: {
            success: `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/success`,
            failure: `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/failure`,
            pending: `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/pending`,
          },
          auto_return: 'approved',
          external_reference: externalReference,
          notification_url: `${process.env.API_URL || 'http://localhost:5000'}/api/payments/notifications`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear preferencia');
      }

      return {
        id: data.id,
        init_point: data.init_point,
      };
    } catch (error: any) {
      console.error('Error creando preferencia:', error);
      throw new Error('Error al crear preferencia de pago: ' + (error.message || 'Error desconocido'));
    }
  }

  async createQRPayment(amount: number, description: string, externalReference: string): Promise<QRResponse> {
    try {
      const response = await fetch(`${this.baseURL}/instore/orders/qr/seller/charges`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          title: description || 'Pago en POS',
          description: description || 'Pago en POS',
          external_reference: externalReference,
          total_amount: amount,
          items: [
            {
              sku_number: 'POS-' + externalReference,
              title: description || 'Pago en POS',
              unit_price: amount,
              quantity: 1,
              total_amount: amount,
            },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear QR de pago');
      }

      return {
        qr_data: data.qr_data,
        in_store_order_id: data.in_store_order_id,
      };
    } catch (error: any) {
      console.error('Error creando QR:', error);
      throw new Error('Error al crear QR de pago: ' + (error.message || 'Error desconocido'));
    }
  }

  async getPayment(paymentId: string): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseURL}/v1/payments/${paymentId}`, {
        headers: this.getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error('Error al obtener pago');
      }

      return data;
    } catch (error: any) {
      console.error('Error obteniendo pago:', error);
      throw new Error('Error al obtener información del pago');
    }
  }

  async refundPayment(paymentId: string) {
    try {
      const response = await fetch(`${this.baseURL}/v1/payments/${paymentId}/refunds`, {
        method: 'POST',
        headers: this.getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error('Error al reembolsar');
      }

      return data;
    } catch (error: any) {
      console.error('Error reembolsando pago:', error);
      throw new Error('Error al reembolsar el pago');
    }
  }

  verifyWebhook(data: any, signature: string): boolean {
    return true;
  }
}

export default new MercadoPagoService();
