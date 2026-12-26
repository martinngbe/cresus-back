import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';


@Entity('nature_offre')
export class NatureOffre extends BaseEntity {
  @Column({ unique: true })
  code!: string;

  @Column()
  libelle!: string;

  @Column({name:'is_facultative',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isFacultative!: boolean;

  @Column({name:'is_fac_obligatoire',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isFacObligatoire!: boolean;

  @Column({name:'is_proportionnelle',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isProportionnelle!: boolean;

  @Column({name:'is_edp',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isEdp!: boolean;

   @Column({name:'is_quote_part',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isQuotePart!: boolean;

  @Column({name:'is_xs',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isXs!: boolean;
  
}
