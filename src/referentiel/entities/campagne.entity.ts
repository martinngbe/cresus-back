import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

@Entity('campagne')
export class Campagne extends BaseEntity {
  @Column({ unique: true })
  code!: string;

  @Column()
  libelle!: string;

  @Column({ name: 'date_debut', type: 'date' })
  dateDebut!: Date;

  @Column({ name: 'date_fin', type: 'date' })
  dateFin!: Date;

  
  @Column({ name: 'is_actif',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isActif: boolean=false;

}
