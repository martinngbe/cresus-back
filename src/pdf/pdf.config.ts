import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';

@Injectable()
export class PdfConfig {
  constructor(private configService: ConfigService) {}

  get templatesDir(): string {
    return path.join(__dirname, 'templates');
  }

  get partialsDir(): string {
    return path.join(this.templatesDir, 'partials');
  }

  get layoutsDir(): string {
    return path.join(this.templatesDir, 'layouts');
  }

  get stylesDir(): string {
    return path.join(this.templatesDir, 'styles');
  }

  get pagesDir(): string {
    return path.join(this.templatesDir, 'pages');
  }

  get puppeteerOptions(): any {
    return {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    };
  }

  get pdfOptions(): any {
    return {
      format: 'A4',
      printBackground: true,
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
    };
  }
}