import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import path from 'path';

@Injectable()
export class PdfConfig {
  constructor(private configService: ConfigService) {}

  get weasyPrintUrl(): string {
    return this.configService.get<string>('WEASYPRINT_URL', 
       process.env.PDF_SERVICE_URL || 'http://cresus-pdf:8000');
  }

  get weasyPrintTimeout(): number {
    return this.configService.get<number>('WEASYPRINT_TIMEOUT_MS', 10000);
  }

  get templatesDir(): string {
    return path.join(__dirname, 'templates');
  }

  get stylesDir(): string {
    return path.join(this.templatesDir, 'styles');
  }
}