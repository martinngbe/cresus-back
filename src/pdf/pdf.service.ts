// src/pdf/pdf.service.ts
import {
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HandlebarsLoader } from './handlebars-loader';
import { PdfConfig } from './pdf.config';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class PdfService implements OnModuleInit {
  private readonly logger = new Logger(PdfService.name);
  private baseCss!: string;
  
  constructor(
    private readonly handlebarsLoader: HandlebarsLoader,
    private readonly config: PdfConfig,
    private readonly httpService: HttpService
  ) {}

  onModuleInit() {
    this.baseCss = this.handlebarsLoader.getBaseCss();
    this.logger.log(`🖨️ PdfService prêt → WeasyPrint : ${this.config.weasyPrintUrl}`);
  }

  /* ============================================================
     RENDU HTML (inchangé — tout le travail Handlebars)
     ============================================================ */

  renderHtml(templateName: string, context: any): string {
    const template = this.handlebarsLoader.compile(`${templateName}`);
    
    return template({
      ...context,
      css: this.baseCss,
      specificCss: this.handlebarsLoader.getSpecificCss('quittance'),
    });
  }

  /* ============================================================
     GÉNÉRATION PDF via WeasyPrint
     ============================================================ */

  /**
   * Envoie le HTML à WeasyPrint et retourne le buffer PDF
   */
  async generatePdf(html: string, filename?: string): Promise<Buffer> {
    //this.logger.log(`🖨️ Génération PDF via WeasyPrint : ${filename || 'document'}`);

    const url = `${this.config.weasyPrintUrl}/generate`; // endpoint standard WeasyPrint
    const timeout = this.config.weasyPrintTimeout;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await firstValueFrom(
          this.httpService.post(url, // `${this.pdfServiceUrl}/generate`,          
            { html, filename },
            { responseType: 'arraybuffer' },
          ),
        );
      clearTimeout(timeoutId);
      const pdfBuffer =Buffer.from(response.data); 
      // Vérification minimale : un PDF commence par "%PDF-"
      const signature = pdfBuffer.subarray(0, 5).toString('ascii');
      if (signature !== '%PDF-') {
        throw new Error(
          `Réponse invalide de WeasyPrint (signature: "${signature}", taille: ${pdfBuffer.length} octets)`,
        );
      }

     // this.logger.log(`✅ PDF généré : ${pdfBuffer.length} octets`);
      return pdfBuffer;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new ServiceUnavailableException(
          `WeasyPrint n'a pas répondu dans les ${timeout}ms`,
        );
      }
      if (err.code === 'ECONNREFUSED') {
        throw new ServiceUnavailableException(
          `WeasyPrint inaccessible à ${this.config.weasyPrintUrl}`,
        );
      }
      this.logger.error(`❌ Erreur WeasyPrint : ${err.message}`);
      throw new ServiceUnavailableException(
        `Échec de la génération PDF : ${err.message}`,
      );
    }
  }

  /* ============================================================
     MÉTHODES SPÉCIFIQUES (compatibilité Controller existant)
     ============================================================ */
/*
  buildQuittanceSingleHtml(context: any): string {
    return this.renderHtml('quittance/single', context);
  }

  buildQuittanceSingleTrancheHtml(context: any): string {
    return this.renderHtml('quittance/tranche', context);
  }

  buildQuittanceSinglePlacementHtml(context: any): string {
    return this.renderHtml('quittance/placement', context);
  }

  buildQuittanceSingleEcheancePmdHtml(context: any): string {
    return this.renderHtml('quittance/echeance-pmd', context);
  }
  */
}