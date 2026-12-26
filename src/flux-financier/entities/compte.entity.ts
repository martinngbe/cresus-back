import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { QuittancePlacement } from '../../quittances/entities/quittance-placement.entity';
import { CompteType } from '../../referentiel/entities/compte-type.entity';
import { Quittance } from 'src/quittances/entities/quittance.entity';
import { NoteDebitCredit } from './note-debit-credit.entity';
import { CompteDetail } from './compte-detail.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/** Compte courant de traité (position d'un acteur sur un traité donné). 
 * Contient le solde CompteDetail. 
 * Le solde peut être en notre faveur ou pas.
 * Génère une NoteDebitCredit
*/

@Entity('compte')
export class Compte extends BaseEntity {

  @Column({ nullable:true , unique: true, update: false})
  numero!: string;

  // provient de CompteDetail.
  @Column({ type: 'decimal', precision: 18, scale: 5, default: 0 })
  solde: number=0;

  
  @Column({ name: 'is_en_notre_faveur',     
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
       })
  isEnNotreFaveur: boolean=false;
  


  // Annulation  
  @Column({ name: 'is_annule',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isAnnule: boolean=false;

  @Column({ name: 'compte_id_annule', nullable: true })
  compteIdAnnule?: number;



    /// Relaltion Quittance
  /// Devise vient de Quittance
  @Column({ name: 'devise_id' })
  deviseId!: number;
  @Column({ name: 'cours_devise', type: 'decimal', precision: 9, scale: 4 , default: 0})
  coursDevise: number=0;




  @ManyToOne(() => Quittance)
  @JoinColumn({ name: 'quittance_id' })
  quittance?: Quittance;
  @Column({ name: 'quittance_id' })
  quittanceId?: number;
  
  /// Relation QuittancePlacement
  @ManyToOne(() => QuittancePlacement, { nullable: true })
  @JoinColumn({ name: 'quittance_placement_id' })
  quittancePlacement?: QuittancePlacement;
  @Column({ name: 'quittance_placement_id', nullable: true })
  quittancePlacementId?: number;

  @OneToMany(() => NoteDebitCredit, (b) => b.compte)
  notesDebitCredit!: NoteDebitCredit[];

  @OneToMany(() => CompteDetail, (b) => b.compte)
  compteDetails!: CompteDetail[];


  @ManyToOne(() => CompteType , {eager:true})
  @JoinColumn({ name: 'compte_type_id' })
  compteType!: CompteType;
  @Column({ name: 'compte_type_id' })
  compteTypeId!: number;

}
