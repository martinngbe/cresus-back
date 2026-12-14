import { Module, Global } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { PdfConfig } from './pdf.config';
import { HandlebarsLoader } from './handlebars-loader';

@Global()
@Module({
  providers: [PdfService, HandlebarsLoader],
  exports: [PdfService],
})
export class PdfModule {}