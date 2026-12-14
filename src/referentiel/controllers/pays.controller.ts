import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CrudController } from '../../common/crud/crud.controller';
import { Pays } from '../entities/pays.entity';
import { PaysService } from '../services/pays.service';
import { CreatePaysDto } from '../dto/create-pays.dto';
import { UpdatePaysDto } from '../dto/update-pays.dto';
import { FindManyOptions, Like } from 'typeorm';

@ApiTags('Pays')
@Controller('pays')
export class PaysController extends CrudController<Pays, CreatePaysDto, UpdatePaysDto> {
  constructor(service: PaysService) {
    super(service);
  }

   // 2. Définir les champs textuels recherchables (exclut id, created_at, branche_id, etc.)
    private readonly SEARCHABLE_FIELDS: (keyof Pays)[] = ['code', 'libelle', 'continent']; 
    // Ajoutez d'autres champs texte ici si votre entité en possède (ex: 'description')
  
    protected buildOptions(query: any): FindManyOptions<Pays> {
      const baseSort: any = {libelle: 'ASC'};// Tri par défaut
      const options: FindManyOptions<Pays> = {
        where: {},
        order: {}, 
      };
      
      if( query.sortKey && query.sortDirection){
          
          options.order ={ [query.sortKey]: `${query.sortDirection}`}
      }else {
        options.order = baseSort
      }
  
      // 3. Filtres exacts (AND)
      const baseWhere: any = {};
      // filtre sur un champs spécifique; Tableau de conditions
      if (query.regionId) {
        baseWhere.region = { id: parseInt(query.regionId, 10) };
      }
  
      // 4. Filtre de recherche globale (LIKE avec OR)
      if (query.search) {
        const searchTerm = `%${query.search}%`;
        
        // On génère un tableau de conditions : 
        // [{ branche: {id: 3}, code: Like('%x%') }, { branche: {id: 3}, libelle: Like('%x%') }]
        // TypeORM interprétera ce tableau comme : (branche=3 AND code LIKE '%x%') OR (branche=3 AND libelle LIKE '%x%')
        const searchConditions = this.SEARCHABLE_FIELDS.map(field => ({
          ...baseWhere,
          [field]: Like(searchTerm),
        }));
  
        options.where = searchConditions;
      } else {
        // Pas de recherche textuelle, on applique seulement les filtres exacts
        options.where = baseWhere;
      }
  
      console.log("options:", options);
      return options;
    }
}
