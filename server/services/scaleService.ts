import { SerialPort } from 'serialport';

class ScaleService {
  private port: SerialPort | null = null;
  private portPath: string = process.env.SCALE_PORT || 'COM2';
  private connected: boolean = false;
  private weight: number = 0;
  private stable: boolean = false;

  async connect(): Promise<void> {
    try {
      if (this.connected) return;

      this.port = new SerialPort({
        path: this.portPath,
        baudRate: 9600,
        dataBits: 8,
        parity: 'none',
        stopBits: 1,
      });

      this.port.on('data', (data: Buffer) => {
        this.parseWeight(data);
      });

      this.port.on('error', (err) => {
        console.error('Error en báscula:', err);
        this.connected = false;
      });

      this.connected = true;
      console.log('✅ Báscula conectada');
    } catch (err: any) {
      console.error('Error al conectar báscula:', err);
      throw new Error('Error al conectar báscula: ' + err.message);
    }
  }

  private parseWeight(data: Buffer): void {
    try {
      // Protocolo estándar para básculas (formato típico: +0.000 kg)
      const text = data.toString('ascii').trim();
      const match = text.match(/([+-]?\d+\.?\d*)/);
      
      if (match) {
        this.weight = parseFloat(match[1]);
        this.stable = text.includes('ST') || text.includes('S'); // ST = Stable
      }
    } catch (err) {
      console.error('Error al parsear peso:', err);
    }
  }

  getWeight(): { weight: number; stable: boolean } {
    return { weight: this.weight, stable: this.stable };
  }

  isConnected(): boolean {
    return this.connected;
  }

  isConfigured(): boolean {
    return !!process.env.SCALE_PORT;
  }

  async disconnect(): Promise<void> {
    if (this.port) {
      this.port.close();
      this.port = null;
      this.connected = false;
    }
  }
}

export default new ScaleService();
