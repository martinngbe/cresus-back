import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { SousBranche } from '../../referentiel/entities/sous-branche.entity';
import { Acteur } from '../../acteurs/entities/acteur.entity';
import { Assure } from '../../acteurs/entities/assure.entity';
import { NatureOffre } from 'src/referentiel/entities/nature-offre.entity';
import { Quittance } from 'src/quittances/entities/quittance.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/**
 * Police d'assurance cédée en réassurance (acceptation ou cession selon
 * isCession). Rattachée à une sous-branche, à la cédante, au courtier
 * éventuel et à l'assuré.
 */
@Entity('police')
export class Police extends BaseEntity {
  @Column({nullable:true , unique: true, update: false})
  numero!: string;

  @Column({ name: 'is_reconduction_tacite',      
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
       })
  isReconductionTacite!: boolean;

  @Column({ name: 'is_iard',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isIard!: boolean; // IARD | VIE

  // FAC | TRAITE  
  // On veut reduire le nombre de jointure
  // cette information peut être lu dans NatureOffre
  @Column({ name: 'is_fac',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isFac!: boolean; // FAC | TRAITE

  @Column({ name: 'is_cession',      
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isCession!: boolean;  //  CESSION | ACCEPTATION


  @OneToMany(() => Quittance, (quittance) => quittance.police , { cascade:true})
  quittances!: Quittance[];

 

  @ManyToOne(() => NatureOffre , {eager:true})
  @JoinColumn({ name: 'nature_offre_id'  })
  natureOffre!: NatureOffre;
  @Column({ name: 'nature_offre_id' })
  natureOffreId!: number;


  // Relation SousBranche
  @ManyToOne(() => SousBranche, {eager:true })
  @JoinColumn({ name: 'sous_branche_id' })
  sousBranche!: SousBranche;
  @Column({ name: 'sous_branche_id' })
  sousBrancheId!: number;



  // Relation Cedente
  @ManyToOne(() => Acteur, {eager:true})
  @JoinColumn({ name: 'acteur_cedante_id' })
  acteurCedante!: Acteur;
  @Column({ name: 'acteur_cedante_id' })
  acteurCedanteId!: number;

  // Relation Réassureur
  @ManyToOne(() => Acteur, {eager:true})
  @JoinColumn({ name: 'acteur_reassureur_id' })
  acteurReassureur!: Acteur;
  @Column({ name: 'acteur_reassureur_id' , nullable:true})
  acteurReassureurId!: number;


// Relation courtier
  @ManyToOne(() => Acteur, { nullable: true , eager:true})
  @JoinColumn({ name: 'acteur_courtier_id' })
  acteurCourtier?: Acteur;
  @Column({ name: 'acteur_courtier_id', nullable: true })
  acteurCourtierId?: number;

  // Relation courtier
  @ManyToOne(() => Assure, { nullable: true , eager:true})
  @JoinColumn({ name: 'assure_id' })
  assure!: Assure;
  @Column({ name: 'assure_id' , nullable:true })
  assureId?: number;
}
