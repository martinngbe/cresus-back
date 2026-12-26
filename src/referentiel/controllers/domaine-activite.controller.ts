import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CrudController } from '../../common/crud/crud.controller';
import { DomaineActivite } from '../entities/domaine-activite.entity';
import { DomaineActiviteService } from '../services/domaine-activite.service';
import { CreateDomaineActiviteDto } from '../dto/create-domaine-activite.dto';
import { UpdateDomaineActiviteDto } from '../dto/update-domaine-activite.dto';
import { FindManyOptions, ILike, Like } from 'typeorm';

@ApiTags('DomaineActivite')
@Controller('domaine-activite')
export class DomaineActiviteController extends CrudController<DomaineActivite, CreateDomaineActiviteDto, UpdateDomaineActiviteDto> {
  constructor(service: DomaineActiviteService) {
    super(service);
  }


   // 2. Définir les champs textuels recherchables (exclut id, created_at, branche_id, etc.)
    private readonly SEARCHABLE_FIELDS: (keyof DomaineActivite)[] = ['code', 'libelle', 'description']; 
    // Ajoutez d'autres champs texte ici si votre entité en possède (ex: 'description')
  
    protected buildOptions(query: any): FindManyOptions<DomaineActivite> {
      const baseSort: any = {libelle: 'ASC'};// Tri par défaut
      const options: FindManyOptions<DomaineActivite> = {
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
  
      console.log("options:", options);
      return options;
    }
}
