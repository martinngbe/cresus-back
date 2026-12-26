import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/** Compte courant de traité (position d'un acteur sur un traité donné). */
@Entity('compte_rubrique')
export class CompteRubrique extends BaseEntity {

  @Column({name:'numero_ordre', type:"int" , default:0})
  numeroOrdre!: number;

  @Column()
  code!: string;

  @Column()
  libelle!: string;

  @Column()
  partie!: string;

  @Column({name:'is_proportionnelle',     
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
      })
  isProportionnelle!: boolean;

  @Column({name:'is_non_proportionnelle',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
    })
  isNonProportionnelle!: boolean;

}
