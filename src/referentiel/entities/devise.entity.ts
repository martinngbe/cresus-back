import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

@Entity('devise')
export class Devise extends BaseEntity {
 
  @Column({ unique: true })
  code!: string;

  @Column()
  libelle!: string;


  @Column({default:1})
  cours: number=1;


  @Column({name:'is_locale',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isLocale!: Boolean

  
}
