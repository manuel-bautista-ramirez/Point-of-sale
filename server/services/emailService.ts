import nodemailer from 'nodemailer';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

interface ReportData {
  type: 'daily' | 'weekly' | 'monthly';
  date: string;
  sales: number;
  revenue: number;
  topProducts: Array<{ name: string; quantity: number }>;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private config: EmailConfig | null = null;

  configure(config: EmailConfig) {
    this.config = config;
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }

  async sendReportEmail(to: string, data: ReportData): Promise<boolean> {
    if (!this.transporter || !this.config) {
      throw new Error('Email service not configured');
    }

    try {
      const subject = `Reporte ${data.type === 'daily' ? 'Diario' : data.type === 'weekly' ? 'Semanal' : 'Mensual'} - POS System`;
      
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #00d4ff; color: white; padding: 20px; text-align: center; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 8px; }
            .stat { display: inline-block; margin: 10px; padding: 15px; background: white; border-radius: 5px; min-width: 150px; }
            .stat-label { color: #666; font-size: 12px; }
            .stat-value { font-size: 24px; font-weight: bold; color: #00d4ff; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background: #00d4ff; color: white; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📊 Reporte de Ventas</h1>
              <p>${data.type === 'daily' ? 'Diario' : data.type === 'weekly' ? 'Semanal' : 'Mensual'}</p>
              <p>${data.date}</p>
            </div>
            <div class="content">
              <div class="stat">
                <div class="stat-label">Ventas</div>
                <div class="stat-value">${data.sales}</div>
              </div>
              <div class="stat">
                <div class="stat-label">Ingresos</div>
                <div class="stat-value">$${data.revenue.toFixed(2)}</div>
              </div>
              
              <h3>🏆 Productos Más Vendidos</h3>
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.topProducts.map(p => `
                    <tr>
                      <td>${p.name}</td>
                      <td>${p.quantity}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="footer">
              <p>Generado automáticamente por POS System</p>
            </div>
          </div>
        </body>
        </html>
      `;

      await this.transporter.sendMail({
        from: this.config.from,
        to,
        subject,
        html,
      });

      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.transporter) return false;
    
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email connection test failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
