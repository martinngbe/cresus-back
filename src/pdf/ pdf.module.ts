import { Module, Global } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { PdfConfig } from './pdf.config';
import { HandlebarsLoader } from './handlebars-loader';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [HttpModule], // Fournit le HttpService
  providers: [PdfService, PdfConfig, HandlebarsLoader],
  exports: [PdfService , PdfConfig],
})
export class PdfModule {}