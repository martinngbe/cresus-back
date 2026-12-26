import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Quittance } from '../../quittances/entities/quittance.entity';
import { QuittancePlacement } from '../../quittances/entities/quittance-placement.entity';
import { Bordereau } from './bordereau.entity';
import { Compte } from './compte.entity';
import { ReglementDetail } from './reglement-detail.entity';
import { SinistreReglementQuittance } from 'src/sinistres/entities/sinistre-reglement-quittance.entity';
import { EcheancePmd } from './echeance-pmd.entity';
import { SinistreReglementQuittancePlacement } from 'src/sinistres/entities/sinistre-reglement-quittance-placement.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/**
 * Note de débit / crédit : pièce comptable générée à partir d'une
 * quittance, d'un bordereau, d'une échéance PMD, d'un compte traité ou
 * d'un sinistre (sinistreId / sinistreRelementQuittance référencent le module
 * sinistres, sans contrainte FK stricte pour rester découplé).
 */
@Entity('note_debit_credit')
export class NoteDebitCredit extends BaseEntity {
 
  // Relation Quittance
  @ManyToOne(() => Quittance)
  @JoinColumn({ name: 'quittance_id' })
  quittance?: Quittance;
  @Column({ name: 'quittance_id' })
  quittanceId?: number;
  // Relation QuittancePlacement
  @ManyToOne(() => QuittancePlacement, { nullable: true })
  @JoinColumn({ name: 'quittance_placement_id' })
  quittancePlacement?: QuittancePlacement;
  @Column({ name: 'quittance_placement_id', nullable: true })
  quittancePlacementId?: number;
  //////////////////////////////
  //  Relation Bordereau
  @ManyToOne(() => Bordereau, { nullable: true  , onDelete:'CASCADE'})
  @JoinColumn({ name: 'bordereau_id' })
  bordereau?: Bordereau;
  @Column({ name: 'bordereau_id', nullable: true })
  bordereauId?: number;
  //////////////////////////////
  // Relation PMD
  @ManyToOne(() => EcheancePmd, { nullable: true  , onDelete:'CASCADE'})
  @JoinColumn({ name: 'echeance_pmd_id' })
  echeancePmd?: EcheancePmd;
  @Column({ name: 'echeance_pmd_id', nullable: true })
  echeancePmdId?: number;
  //////////////////////////////
  // Relation Compte
  @ManyToOne(() => Compte, { nullable: true  , onDelete:'CASCADE'})
  @JoinColumn({ name: 'compte_id' })
  compte?: Compte;
  @Column({ name: 'compte_id', nullable: true })
  compteId?: number;

  //////////////  SINISTRE /////////////////////////////////
  // Relation SinistreReglementQuittance
  @ManyToOne(() => SinistreReglementQuittance, { nullable: true })
  @JoinColumn({ name: 'sinistre_reglement_quittance_id' })
  sinistreReglementQuittance?: SinistreReglementQuittance;
  @Column({ name: 'sinistre_reglement_quittance_id', nullable: true })
  sinistreReglementQuittanceId?: number;
  // Relation SinistreReglementQuittancePlacement
  @ManyToOne(() => SinistreReglementQuittancePlacement, { nullable: true })
  @JoinColumn({ name: 'sinistre_reglement_quittance_placement_id' })
  sinistreReglementQuittancePlacement?: SinistreReglementQuittancePlacement;
  @Column({ name: 'sinistre_reglement_quittance_placement_id', nullable: true })
  sinistreReglementQuittancePlacementId?: number;



  /**
   * ✅ Relation inverse : une NDC peut être référencée par plusieurs ReglementDetail
   */
  @OneToMany(() => ReglementDetail, (rd) => rd.noteDebitCredit)
  reglementDetails!: ReglementDetail[]; 


  @Column({ name: 'sinistre_id', nullable: true })
  sinistreId?: number;

  @Column({ name: 'sinistre_evaluation_id', nullable: true })
  sinistreEvaluationId?: number;

  @Column({ name: 'is_placement',      
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
       })
  isPlacement: boolean=false;

  @Column({ name: 'is_proportionnel',     
      type: 'smallint', 
      default: 1,
      transformer: new SmallIntBooleanTransformer()
     })
  isProportionnel: boolean=false;

  @Column({ name: 'is_fac',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isFac: boolean=false;

  @Column({ name: 'is_sinistre',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isSinistre: boolean=false;

  // true = débit, false = crédit
  @Column({ name: 'is_debit',     
      type: 'smallint', 
      default: 1,
      transformer: new SmallIntBooleanTransformer()
     })
  isDebit: boolean=false;

  @Column({ name: 'devise_id' })
  deviseId!: number;

  @Column({ name: 'cours_devise', type: 'decimal', precision: 18, scale: 5 })
  coursDevise: number = 0;

  @Column({ type: 'decimal', precision: 18, scale: 5 })
  montant: number=0;

  // Annulation
  @Column({ name: 'is_annule',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isAnnule: boolean=false;
  @Column({ name: 'note_debit_credit_id_annule', nullable: true })
  noteDebitCreditIdAnnule?: number;
}
