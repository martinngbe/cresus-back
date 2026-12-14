// src/pdf/pdf.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import { HandlebarsLoader } from './handlebars-loader';

@Injectable()
export class PdfService implements OnModuleInit {
  private readonly logger = new Logger(PdfService.name);

  // ✅ Le "!" indique à TypeScript que l'initialisation se fait dans onModuleInit
  private baseCss!: string;
  private quittanceCss!: string;

  constructor(private readonly handlebarsLoader: HandlebarsLoader) {}

  onModuleInit() {
    this.logger.log('📄 Chargement des styles CSS...');
    
    // Récupération des CSS via le loader
    this.baseCss = this.handlebarsLoader.getBaseCss();
    this.quittanceCss = this.handlebarsLoader.getSpecificCss('quittance');
    
    this.logger.log('✅ Styles CSS chargés avec succès');
  }

  /**
   * Méthode générique de rendu (recommandée pour le futur)
   */
  renderHtml(templateName: string, context: any): string {
    const template = this.handlebarsLoader.compile(`pages/${templateName}`);
    return template({
      ...context,
      css: this.baseCss,
      specificCss: this.quittanceCss,
    });
  }

  /**
   * Génère le PDF à partir du HTML
   */
  async generatePdf(html: string, filename?: string): Promise<Buffer> {
    this.logger.log(`🖨️ Génération du PDF : ${filename || 'document'}`);
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      // ✅ Correction de l'erreur "networkidle0" vue précédemment
      await page.setContent(html, { waitUntil: 'load' }); 
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  /* ============================================================
     MÉTHODES SPÉCIFIQUES (Pour compatibilité avec votre Controller actuel)
     ============================================================ */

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
}