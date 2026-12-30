import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CrudController } from 'src/common/crud/crud.controller';
import { CreateAssureDto } from '../dto/create-assure.dto';
import { UpdateAssureDto } from '../dto/update-assure.dto';
import { Assure } from '../entities/assure.entity';
import { AssureService } from '../services/assure.service';
import { FindManyOptions, ILike } from 'typeorm';

@ApiTags('Assure')
@Controller('assure')
export class AssureController extends CrudController<Assure, CreateAssureDto, UpdateAssureDto> {
  constructor(service: AssureService) {
    super(service);
  }
    private readonly SEARCHABLE_FIELDS: (keyof Assure)[] = 
     ['numero', 'sigle', 'raisonSociale', 'email', 'adresse' , 'telephone']; 
     
   // les diffentes options ou filtre pour 
      protected buildOptions(query: any): FindManyOptions<Assure> {
       const baseSort: any = {raisonSociale: 'ASC'};// Tri par défaut
       const options: FindManyOptions<Assure> = {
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
      
        // 4. Filtre de recherche globale (LIKE avec OR)
        if (query.search && this.SEARCHABLE_FIELDS.length > 0) {
          const searchTerm = `%${query.search}%`;
          const searchConditions = this.SEARCHABLE_FIELDS.map(field => ({
            ...baseWhere,
            [field]: ILike(searchTerm),
          }));
    
          options.where = searchConditions;
        } else {
          // Pas de recherche textuelle, on applique seulement les filtres exacts
          options.where = baseWhere;
        }    
        return options;
      }
}
