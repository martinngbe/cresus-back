import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import Decimal from 'decimal.js';
import { DecimalTransformer } from 'src/common/transformers/decimal.transformer';
import { TempCompte } from './temp-compte.entity';
import { CompteRubrique } from './compte-rubrique.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/** Ligne de mouvement (débit/crédit) d'un compte traité. */
@Entity('temp_compte_detail')
export class TempCompteDetail extends BaseEntity {

  
  @Column({ name: 'devise_id' })
  deviseId!: number;
  @Column({ name: 'cours_devise',type: 'decimal', precision: 18, scale: 4, default: 0, transformer: new DecimalTransformer()})
  coursDevise:  Decimal = new Decimal(0);


  @Column({type: 'decimal', precision: 18, scale: 5, default: 0, transformer: new DecimalTransformer()})
  debit: Decimal = new Decimal(0);

  @Column({ type: 'decimal', precision: 18, scale: 5, default: 0, transformer: new DecimalTransformer()})
  credit: Decimal = new Decimal(0);


  @Column({ name: 'is_annule',      
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
       })
  isAnnule: boolean=false;

  @Column({ name: 'compte_detail_id_annule', nullable: true })
  compteTratieDetailIdAnnule?: number;



  ////// RELATION
  @ManyToOne(() => TempCompte , { eager:true , onDelete:'CASCADE' })
  @JoinColumn({ name: 'compte_id' })
  compte!: TempCompte;
  @Column({ name: 'compte_id' })
  compteId!: number;
  
  @ManyToOne(() => CompteRubrique)
  @JoinColumn({ name: 'compte_rubrique_id' })
  compteRubrique!: CompteRubrique;
  @Column({ name: 'compte_rubrique_id' })
  compteRubriqueId!: number;
}
