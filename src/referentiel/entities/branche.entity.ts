import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SousBranche } from './sous-branche.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

@Entity('branche')
export class Branche extends BaseEntity {
  @Column({ unique: true })
  code!: string;

  @Column()
  libelle!: string;

  @Column({name:"is_retro_conventionnelle" ,  type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()})
  isRetroConventionnelle!: boolean;

  @OneToMany(() => SousBranche, (sousBranche) => sousBranche.branche)
  sousBranches!: SousBranche[];
}
