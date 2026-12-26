import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

@Entity('branche_retro_cession')
export class BrancheRetroCession extends BaseEntity {
  @Column({ unique: true })
  code!: string;

  @Column()
  libelle!: string;


  @Column({name:'is_iard' ,type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer() })
  isIard!: boolean;

}
