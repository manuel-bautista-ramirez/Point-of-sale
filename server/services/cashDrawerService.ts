import { SerialPort } from 'serialport';

class CashDrawerService {
  private port: SerialPort | null = null;
  private portPath: string = process.env.CASH_DRAWER_PORT || 'COM1';

  async openDrawer(): Promise<void> {
    try {
      if (!this.port) {
        this.port = new SerialPort({
          path: this.portPath,
          baudRate: 9600,
          dataBits: 8,
          parity: 'none',
          stopBits: 1,
        });
      }

      // Secuencia de apertura estándar para cajones de dinero ESC/POS
      // ESC p m t1 t2 t3
      const openCommand = Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]);
      
      this.port.write(openCommand, (err) => {
        if (err) {
          console.error('Error al enviar comando al cajón:', err);
          throw new Error('Error al abrir cajón de dinero');
        }
        console.log('✅ Cajón de dinero abierto');
      });

      // Cerrar puerto después de enviar el comando
      setTimeout(() => {
        if (this.port) {
          this.port.close();
          this.port = null;
        }
      }, 1000);
    } catch (err: any) {
      console.error('Error al abrir cajón de dinero:', err);
      throw new Error('Error al abrir cajón de dinero: ' + err.message);
    }
  }

  isConfigured(): boolean {
    return !!process.env.CASH_DRAWER_PORT;
  }

  async testConnection(): Promise<boolean> {
    try {
      const ports = await SerialPort.list();
      const portExists = ports.some(p => p.path === this.portPath);
      return portExists;
    } catch (err) {
      return false;
    }
  }
}

export default new CashDrawerService();
