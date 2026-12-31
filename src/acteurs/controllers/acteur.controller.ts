import { Controller, Get, Param, ParseIntPipe, Query, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CrudController } from 'src/common/crud/crud.controller';
import { Acteur } from '../entities/acteur.entity';
import { Response } from 'express';
import { FindManyOptions, ILike } from 'typeorm';
import { CreateActeurDto } from '../dto/create-acteur.dto';
import { UpdateActeurDto } from '../dto/update-acteur.dto';
import { ActeurService } from '../services/acteur.service';
import { PdfService } from 'src/pdf/pdf.service';

@ApiTags('Acteur')
@Controller('acteur')
export class ActeurController extends CrudController<Acteur, CreateActeurDto, UpdateActeurDto> {
  constructor(
    service: ActeurService , 
     private readonly pdfService: PdfService, // 🌟 Injection
  ) {
    super(service);
  }

     private readonly SEARCHABLE_FIELDS: (keyof Acteur)[] = 
     ['numero', 'sigle', 'raisonSociale', 'email', 'adresse' , 'telephone']; 
       
   // les diffentes options ou filtre pour 
  protected buildOptions(query: any): FindManyOptions<Acteur> {
    const options: FindManyOptions<Acteur> = {
      order: { raisonSociale: 'ASC' }, // Tri par défaut
    };
    console.log('_______ ActeurController.buildOptions _______');
    console.log('query:',query);
    // 1. Gestion du tri
    if (query.sortKey && query.sortDirection) {
      options.order = { [query.sortKey]: query.sortDirection };
    }

    // 2. Construction des conditions de rôles (OR entre les rôles)
    const roleConditions: any[] = [];
    if (query.roles) {
      // Gestion sécurisée : query.roles peut être une chaîne "a,b" ou un tableau ["a", "b"] 
      // selon la façon dont le client envoie la requête
      const rolesArray = Array.isArray(query.roles)
        ? query.roles.map((r: string) => r.trim().toLowerCase())
        : query.roles.split(',').map((r: string) => r.trim().toLowerCase());

      if (rolesArray.includes('courtier')) {
        roleConditions.push({ isCourtier: true });
      }
      if (rolesArray.includes('assureur') || rolesArray.includes('compagnieassurance')) {
        roleConditions.push({ isCompagnieAssurance: true });
      }
      if (rolesArray.includes('reassureur')) {
        roleConditions.push({ isReassureur: true });
      }
    }
    console.log('roleConditions:',roleConditions);
    // 3. Construction des conditions de recherche (OR entre les champs)
    const searchConditions: any[] = [];
    if (query.search && this.SEARCHABLE_FIELDS.length > 0) {
      const searchTerm = `%${query.search}%`;
      for (const field of this.SEARCHABLE_FIELDS) {
        searchConditions.push({ [field]: ILike(searchTerm) });
      }
    }
    console.log('searchConditions:',searchConditions);
    // 4. Combinaison des conditions
    // Objectif : (Rôle A OU Rôle B) ET (Recherche X OU Recherche Y)
    // En TypeORM, on utilise le produit cartésien pour traduire cette logique dans un tableau `where`.
    if (roleConditions.length > 0 && searchConditions.length > 0) {
      const combinedWhere: any[] = [];
      for (const roleCond of roleConditions) {
        for (const searchCond of searchConditions) {
          combinedWhere.push({
            ...roleCond,
            ...searchCond,
          });
        }
      }
       console.log('combinedWhere:',combinedWhere);
      options.where = combinedWhere;
    } else if (roleConditions.length > 0) {
      options.where = roleConditions;
    } else if (searchConditions.length > 0) {
      options.where = searchConditions;
    } else {
      options.where = {}; // Aucun filtre spécifique
    }
   
    console.log('options: ', options);
    
    return options;
  }


  @Get('print/all')
  async printAllActeurs(@Query() query: any, @Res() res: Response) {
    // On réutilise buildOptions pour garder les filtres (rôles, tri, etc.)
    console.log('______ ActeurController.printAllActeurs  _____ ')
    const options = this.buildOptions(query);
    const acteurs = await this.service.findAll(options);
    // console.log('______ query: ',query)
    // console.log('______ options: ',options)
    // console.log('______ acteurs: ',acteurs)
    const html = this.pdfService.renderHtml('acteurs/list',acteurs);
   
    //console.log('html:',html)
    const pdfBuffer = await this.pdfService.generatePdf(html, 'liste-acteurs.pdf');

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="liste-acteurs.pdf"', // inline pour affichage direct dans le navigateur/iframe
      'Content-Length': pdfBuffer.length.toString(),
    });
    res.end(pdfBuffer);
  }

  @Get(':id/print')
  async printActeur(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const acteur = await this.service.findOne(id);
    
    const html = this.pdfService.renderHtml('acteurs/single' ,acteur);
    const filename = `acteur-${acteur.numero || acteur.sigle || id}.pdf`;
    const pdfBuffer = await this.pdfService.generatePdf(html, filename);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`, // inline pour affichage direct
      'Content-Length': pdfBuffer.length.toString(),
    });
    res.end(pdfBuffer);
  }


}
