// quittance.controller.ts
import {
  Controller, Get, Param, ParseIntPipe, Patch, Post, Body,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { QuittanceService } from '../services/quittance.service';
import { Quittance } from '../entities/quittance.entity';
import { CrudController } from 'src/common/crud/crud.controller';
import { CreateQuittanceDto } from '../dto/create-quittance.dto';
import { UpdateQuittanceDto } from '../dto/update-quittance.dto';
import {  FindManyOptions, ILike, Like, Raw } from 'typeorm';
import { Response } from 'express';
import { PdfService } from 'src/pdf/pdf.service';
import { QuittancePdfContextService } from '../services/quittance-pdf-context.service';
import * as fs from 'fs';

@ApiTags('Métier Affaires - Quittances')
@Controller('quittance')
export class QuittanceController extends CrudController<Quittance, CreateQuittanceDto, UpdateQuittanceDto> {
  constructor(
    private readonly quittanceService: QuittanceService,
     private readonly quittancePdfContextService: QuittancePdfContextService,
    private readonly pdfService: PdfService, // 🌟 Injection
  ) {
    super(quittanceService);
  }

  private readonly SEARCHABLE_FIELDS: (keyof Quittance)[] = ['numero', 'dateEffet', 'dateEcheance'];

  protected  buildOptions(query: any): FindManyOptions<Quittance> {
      const options: FindManyOptions<Quittance> = {
        where: {},
        order: {},
        relations: ['police', 'police.natureOffre', 'police.acteurCedante', 'police.sousBranche', 'police.natureOffre'], 
        // ✅ AJOUT : Indispensable pour filtrer sur les relations imbriquées
      };
      console.log("_________________________________");
      console.log("QuittanceController query:", query);
      console.log("_________________________________");
      
      const baseSort: any = { createdAt: 'DESC' };
      if (query.sortKey && query.sortDirection) {
          options.order = { [query.sortKey]: `${query.sortDirection}` };
      } else {
        options.order = baseSort;
      }   

      const baseWhere: any = {};
      
      // 1. Filtre sur policeId
      if (query.policeId) {
        baseWhere.police = { id: parseInt(query.policeId, 10) }; 
      }

            // 4. Filtrage sur isFac de la police associée
      if (query.cedanteId !== undefined) {
        if (!baseWhere.police) baseWhere.police = {};
        baseWhere.police.acteurCedante = { id: parseInt(query.cedanteId, 10) };
      }

      if (query.sousBrancheId !== undefined) {
        if (!baseWhere.police) baseWhere.police = {};
        baseWhere.police.sousBranche = { id: parseInt(query.sousBrancheId, 10) };
      }
      if (query.natureOffreId !== undefined) {
        if (!baseWhere.police) baseWhere.police = {};
        baseWhere.police.natureOffre = { id: parseInt(query.natureOffreId, 10) };
      }
      // console.log("options QuittanceController query.natureOffreId:", query.natureOffreId);
      // console.log("options baseWhere :", baseWhere);
     


      // 2. Filtrage sur isCession de la police associée
      if (query.isCession !== undefined) {
        if (!baseWhere.police) baseWhere.police = {};
        baseWhere.police.isCession = query.isCession === 'true' || query.isCession === true;
      }
      
      // 3. Filtrage sur isFac de la police associée
      if (query.isFac !== undefined) {
        if (!baseWhere.police) baseWhere.police = {};
        baseWhere.police.isFac = query.isFac === 'true' || query.isFac === true;
      }

      // ✅ 4. NOUVEAU : Filtrage sur isProportionnelle de la NatureOffre associée à la Police
      if (query.isProportionnelle !== undefined) {
        if (!baseWhere.police) {
          baseWhere.police = {};
        }
        if (!baseWhere.police.natureOffre) {
          baseWhere.police.natureOffre = {};
        }
        // Conversion de la valeur (string depuis l'URL) en booléen
        baseWhere.police.natureOffre.isProportionnelle = query.isProportionnelle === 'true' || query.isProportionnelle === true;
      }
      // NOUVEAU : Filtrage sur isXs de la NatureOffre associée à la Police
      if (query.isXs !== undefined) {
        if (!baseWhere.police) {
          baseWhere.police = {};
        }
        if (!baseWhere.police.natureOffre) {
          baseWhere.police.natureOffre = {};
        }
        // Conversion de la valeur (string depuis l'URL) en booléen
        baseWhere.police.natureOffre.isXs = query.isXs === 'true' || query.isXs === true;
      }
      // ✅ NOUVEAU : Filtrage sur la Campagne (basé sur la dateEffet)
    if (query.campagneId) {
      const campagneId = parseInt(query.campagneId, 10);
      baseWhere.dateEffet = Raw(
        (alias) => `${alias} BETWEEN `
          + `(SELECT c.date_debut FROM campagne c WHERE c.id = :campagneId) `
          + `AND (SELECT c.date_fin FROM campagne c WHERE c.id = :campagneId)`,
        { campagneId },
      );
    }

      // 5. Filtre de recherche globale (LIKE avec OR)
      if (query.search && this.SEARCHABLE_FIELDS.length > 0) {
        const searchTerm = `%${query.search}%`;      
        const searchConditions = this.SEARCHABLE_FIELDS.map(field => ({
          ...baseWhere, // ✅ Préserve les filtres de relations (police, natureOffre)
          [field]: ILike(searchTerm),
        }));
        options.where = searchConditions;
      } else {
        options.where = baseWhere;
      }

      console.log("options QuittanceController:", JSON.stringify(options, null, 2));
      console.log("options QuittanceController:",options);
     
      console.log("_____________________________________");

      return options;
  }

  // ✅ Endpoint d'annulation corrigé
  @Patch(':id/annuler')
  @ApiOperation({ summary: 'Annule une quittance (copie miroir + cascade)' })
  annuler(@Param('id', ParseIntPipe) id: number): Promise<Quittance> {
    return this.quittanceService.annuler(id);
  }

  // ✅ Endpoint d'émission (verrou définitif)
  @Patch(':id/emettre')
  @ApiOperation({ summary: 'Émet la quittance (verrouille le calcul)' })
  emettre(@Param('id', ParseIntPipe) id: number): Promise<Quittance> {
    return this.quittanceService.emettre(id);
  }

  // ✅ Simulation pour le front (aperçu)
  @Post('simuler')
  @ApiOperation({ summary: 'Simule le calcul sans persister' })
  simuler(@Body() dto: Partial<Quittance>): Partial<Quittance> {
    return this.quittanceService.simuler(dto);
  }
@Get(':id/print')
async printSingle(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
  await this.sendPdf('quittance/single', id, res);
}
@Get(':id/print-tranche')
async printTranche(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
  await this.sendPdf('quittance/tranche', id, res);
}
@Get(':id/print-placement')
async printPlacement(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
  await this.sendPdf('quittance/placement', id, res);
}
@Get(':id/print-echeance-pmd')
async printEcheance(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
  await this.sendPdf('quittance/echeance-pmd', id, res);
}
@Get(':id/bordereau')
async printBorderau(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
  await this.sendPdf('quittance/bordereau', id, res);
}
private async sendPdf(pagePath: string, id: number, res: Response) {
  const ctx = await this.quittanceService.printQuittanceSingle(id);
  const html = this.pdfService.renderHtml(pagePath, ctx);
  console.log(' ____ sendPdf html:',html)
  //fs.writeFileSync('/tmp/debug-quittance.html', html, 'utf8');
  const pdf = await this.pdfService.generatePdf(html);
  const filename = `Quittance-${ctx.quittance.numero}.pdf`; // ✅ .numero est dans ctx.quittance
  res.set({ 'Content-Type': 'application/pdf',
    'Content-Disposition': `inline; filename="${filename}"`,
    'Content-Length': pdf.length.toString() });
  res.end(pdf);
}
}