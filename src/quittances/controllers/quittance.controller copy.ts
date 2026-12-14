// // quittance.controller.ts
// import {
//   Controller, Get, Param, ParseIntPipe, Patch, Post, Body,
//   Res,
// } from '@nestjs/common';
// import { ApiTags, ApiOperation } from '@nestjs/swagger';
// import { QuittanceService } from '../services/quittance.service';
// import { Quittance } from '../entities/quittance.entity';
// import { CrudController } from 'src/common/crud/crud.controller';
// import { CreateQuittanceDto } from '../dto/create-quittance.dto';
// import { UpdateQuittanceDto } from '../dto/update-quittance.dto';
// import {  FindManyOptions, Like, Raw } from 'typeorm';
// import { Response } from 'express';
// import { PdfService } from 'src/pdf/pdf.service';
// import { QuittancePdfContextService } from '../services/quittance-pdf-context.service';

// @ApiTags('Métier Affaires - Quittances')
// @Controller('quittance')
// export class QuittanceController extends CrudController<Quittance, CreateQuittanceDto, UpdateQuittanceDto> {
//   constructor(
//     private readonly quittanceService: QuittanceService,
//      private readonly quittancePdfContextService: QuittancePdfContextService,
//     private readonly pdfService: PdfService, // 🌟 Injection
//   ) {
//     super(quittanceService);
//   }

//   private readonly SEARCHABLE_FIELDS: (keyof Quittance)[] = ['numero', 'dateEffet', 'dateEcheance'];

//   protected  buildOptions(query: any): FindManyOptions<Quittance> {
//       const options: FindManyOptions<Quittance> = {
//         where: {},
//         order: {},
//         relations: ['police', 'police.natureOffre', 'police.acteurCedante', 'police.sousBranche', 'police.natureOffre'], 
//         // ✅ AJOUT : Indispensable pour filtrer sur les relations imbriquées
//       };
//       console.log("_________________________________");
//       console.log("QuittanceController query:", query);
//       console.log("_________________________________");
      
//       const baseSort: any = { createdAt: 'DESC' };
//       if (query.sortKey && query.sortDirection) {
//           options.order = { [query.sortKey]: `${query.sortDirection}` };
//       } else {
//         options.order = baseSort;
//       }   

//       const baseWhere: any = {};
      
//       // 1. Filtre sur policeId
//       if (query.policeId) {
//         baseWhere.police = { id: parseInt(query.policeId, 10) }; 
//       }

//             // 4. Filtrage sur isFac de la police associée
//       if (query.cedanteId !== undefined) {
//         if (!baseWhere.police) baseWhere.police = {};
//         baseWhere.police.acteurCedante = { id: parseInt(query.cedanteId, 10) };
//       }

//       if (query.sousBrancheId !== undefined) {
//         if (!baseWhere.police) baseWhere.police = {};
//         baseWhere.police.sousBranche = { id: parseInt(query.sousBrancheId, 10) };
//       }
//       if (query.natureOffreId !== undefined) {
//         if (!baseWhere.police) baseWhere.police = {};
//         baseWhere.police.natureOffre = { id: parseInt(query.natureOffreId, 10) };
//       }
//       // console.log("options QuittanceController query.natureOffreId:", query.natureOffreId);
//       // console.log("options baseWhere :", baseWhere);
     


//       // 2. Filtrage sur isCession de la police associée
//       if (query.isCession !== undefined) {
//         if (!baseWhere.police) baseWhere.police = {};
//         baseWhere.police.isCession = query.isCession === 'true' || query.isCession === true;
//       }
      
//       // 3. Filtrage sur isFac de la police associée
//       if (query.isFac !== undefined) {
//         if (!baseWhere.police) baseWhere.police = {};
//         baseWhere.police.isFac = query.isFac === 'true' || query.isFac === true;
//       }

//       // ✅ 4. NOUVEAU : Filtrage sur isProportionnelle de la NatureOffre associée à la Police
//       if (query.isProportionnelle !== undefined) {
//         if (!baseWhere.police) {
//           baseWhere.police = {};
//         }
//         if (!baseWhere.police.natureOffre) {
//           baseWhere.police.natureOffre = {};
//         }
//         // Conversion de la valeur (string depuis l'URL) en booléen
//         baseWhere.police.natureOffre.isProportionnelle = query.isProportionnelle === 'true' || query.isProportionnelle === true;
//       }
//       // NOUVEAU : Filtrage sur isXs de la NatureOffre associée à la Police
//       if (query.isXs !== undefined) {
//         if (!baseWhere.police) {
//           baseWhere.police = {};
//         }
//         if (!baseWhere.police.natureOffre) {
//           baseWhere.police.natureOffre = {};
//         }
//         // Conversion de la valeur (string depuis l'URL) en booléen
//         baseWhere.police.natureOffre.isXs = query.isXs === 'true' || query.isXs === true;
//       }
//       // ✅ NOUVEAU : Filtrage sur la Campagne (basé sur la dateEffet)
//     if (query.campagneId) {
//       const campagneId = parseInt(query.campagneId, 10);
//       baseWhere.dateEffet = Raw(
//         (alias) => `${alias} BETWEEN `
//           + `(SELECT c.date_debut FROM campagne c WHERE c.id = :campagneId) `
//           + `AND (SELECT c.date_fin FROM campagne c WHERE c.id = :campagneId)`,
//         { campagneId },
//       );
//     }

//       // 5. Filtre de recherche globale (LIKE avec OR)
//       if (query.search && this.SEARCHABLE_FIELDS.length > 0) {
//         const searchTerm = `%${query.search}%`;      
//         const searchConditions = this.SEARCHABLE_FIELDS.map(field => ({
//           ...baseWhere, // ✅ Préserve les filtres de relations (police, natureOffre)
//           [field]: Like(searchTerm),
//         }));
//         options.where = searchConditions;
//       } else {
//         options.where = baseWhere;
//       }

//       console.log("options QuittanceController:", JSON.stringify(options, null, 2));
//       console.log("options QuittanceController:",options);
     
//       console.log("_____________________________________");

//       return options;
//   }

//   // ✅ Endpoint d'annulation corrigé
//   @Patch(':id/annuler')
//   @ApiOperation({ summary: 'Annule une quittance (copie miroir + cascade)' })
//   annuler(@Param('id', ParseIntPipe) id: number): Promise<Quittance> {
//     return this.quittanceService.annuler(id);
//   }

//   // ✅ Endpoint d'émission (verrou définitif)
//   @Patch(':id/emettre')
//   @ApiOperation({ summary: 'Émet la quittance (verrouille le calcul)' })
//   emettre(@Param('id', ParseIntPipe) id: number): Promise<Quittance> {
//     return this.quittanceService.emettre(id);
//   }

//   // ✅ Simulation pour le front (aperçu)
//   @Post('simuler')
//   @ApiOperation({ summary: 'Simule le calcul sans persister' })
//   simuler(@Body() dto: Partial<Quittance>): Partial<Quittance> {
//     return this.quittanceService.simuler(dto);
//   }

//    @Get(':id/print')
//   async printQuittanceSingle(
//     @Param('id', ParseIntPipe) id: number,
//     @Res() res: Response,
//   ) {
//     const context = await this.quittancePdfContextService.buildContext(id);
//     const pdfBuffer = await this.pdfService.generatePdfFromTemplate(
//       'quittance/single',
//       context,
//     );

//     const filename = `Quittance-${context.quittance.numero}.pdf`;
//     res.set({
//       'Content-Type': 'application/pdf',
//       'Content-Disposition': `inline; filename="${filename}"`,
//       'Content-Length': pdfBuffer.length.toString(),
//     });
//     res.end(pdfBuffer);
//   }


// /*
//   @Get(':id/print')
//   async printQuittanceSingle(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
//     console.log(' ____ QuittanceController.printQuittanceSingle ____') 
//     const quittanceContext = await this.quittanceService.printQuittanceSingle(id);
    
//     const html = this.pdfService.buildQuittanceSingleHtml(quittanceContext);
//     console.log('>>>>>> html:',html) 
//     const filename = `Quittance-${quittanceContext.numero}.pdf`;
//     const pdfBuffer = await this.pdfService.generatePdf(html, filename);

//     // ✅ DEBUG : taille + signature du PDF
//     console.log('pdfBuffer.length:', pdfBuffer.length);
//     console.log('pdfBuffer signature:', pdfBuffer.subarray(0, 5).toString()); // doit être "%PDF-"
      
//   res.set({
//       'Content-Type': 'application/pdf',
//       'Content-Disposition': `inline; filename="${filename}"`, // inline pour affichage direct
//       'Content-Length': pdfBuffer.length.toString(),
//     });
//     res.end(pdfBuffer);
//   }
//   */

//   @Get(':id/print-tranche')
//   async buildQuittanceSingleTrancheHtml(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
//     console.log(' ____ QuittanceController.buildQuittanceSingleTrancheHtml ____') 
//     const quittanceContext = await this.quittanceService.printQuittanceSingle(id);
    
//     const html = this.pdfService.buildQuittanceSingleTrancheHtml(quittanceContext);
//     //console.log('>>>>>> html:',html) 
//     const filename = `Quittance-${quittanceContext.numero}.pdf`;
//     const pdfBuffer = await this.pdfService.generatePdf(html, filename);

//     // ✅ DEBUG : taille + signature du PDF
//     //console.log('pdfBuffer.length:', pdfBuffer.length);
//     //console.log('pdfBuffer signature:', pdfBuffer.subarray(0, 5).toString()); // doit être "%PDF-"
      
//   res.set({
//       'Content-Type': 'application/pdf',
//       'Content-Disposition': `inline; filename="${filename}"`, // inline pour affichage direct
//       'Content-Length': pdfBuffer.length.toString(),
//     });
//     res.end(pdfBuffer);
//   }

//   @Get(':id/print-placement')
//   async buildQuittanceSinglePlacementHtml(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
//     console.log(' ____ QuittanceController.buildQuittanceSinglePlacementHtml ____') 
//     const quittanceContext = await this.quittanceService.printQuittanceSingle(id);
    
//     const html = this.pdfService.buildQuittanceSinglePlacementHtml(quittanceContext);
//     //console.log('>>>>>> html:',html) 
//     const filename = `Quittance-${quittanceContext.numero}.pdf`;
//     const pdfBuffer = await this.pdfService.generatePdf(html, filename);

//     // ✅ DEBUG : taille + signature du PDF
//     //console.log('pdfBuffer.length:', pdfBuffer.length);
//     //console.log('pdfBuffer signature:', pdfBuffer.subarray(0, 5).toString()); // doit être "%PDF-"
      
//   res.set({
//       'Content-Type': 'application/pdf',
//       'Content-Disposition': `inline; filename="${filename}"`, // inline pour affichage direct
//       'Content-Length': pdfBuffer.length.toString(),
//     });
//     res.end(pdfBuffer);
//   }


//   @Get(':id/print-echeance-pmd')
//   async buildQuittanceSingleEcheancePmdHtml(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
//     console.log(' ____ QuittanceController.buildQuittanceSingleEcheancePmdHtml ____') 
//     const quittanceContext = await this.quittanceService.printQuittanceSingle(id);
    
//     const html = this.pdfService.buildQuittanceSingleEcheancePmdHtml(quittanceContext);
//     //console.log('>>>>>> html:',html) 
//     const filename = `Quittance-${quittanceContext.numero}.pdf`;
//     const pdfBuffer = await this.pdfService.generatePdf(html, filename);

//     // ✅ DEBUG : taille + signature du PDF
//     //console.log('pdfBuffer.length:', pdfBuffer.length);
//     //console.log('pdfBuffer signature:', pdfBuffer.subarray(0, 5).toString()); // doit être "%PDF-"
      
//   res.set({
//       'Content-Type': 'application/pdf',
//       'Content-Disposition': `inline; filename="${filename}"`, // inline pour affichage direct
//       'Content-Length': pdfBuffer.length.toString(),
//     });
//     res.end(pdfBuffer);
//   }  

// }