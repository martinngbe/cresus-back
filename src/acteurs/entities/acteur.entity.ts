import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Pays } from '../../referentiel/entities/pays.entity';
import { DomaineActivite } from '../../referentiel/entities/domaine-activite.entity';
import { Contact } from './contact.entity';
import { Sinistre } from 'src/sinistres/entities/sinistre.entity';
import { SinistreActeur } from 'src/sinistres/entities/sinistre-acteur.entity';
import { CessionLegale } from 'src/referentiel/entities/cession-legale.entity';
import { SmallIntBooleanTransformer } from 'src/common/transformers/smallint-boolean.transformer';

/**
 * Toute partie prenante du système : cédante, courtier, réassureur...
 * Les booléens isCourtier / isCompagnieAssurance / isReassureur permettent
 * de qualifier le rôle (un acteur peut cumuler plusieurs rôles).
 */
@Entity('acteur')
export class Acteur extends BaseEntity {
  @Column({ nullable: true })
  numero!: string

  @Column({ nullable: true })
  sigle!: string 

  @Column({ name: 'raison_sociale' ,nullable: true })
  raisonSociale!: string;


  @Column({nullable:true})
  email!: string;

  @Column({nullable:true})
  adresse!: string;

  @Column({nullable:true})
  telephone!: string;

  @Column({nullable:true})
  siteweb!: string;

  @Column({ name: 'coordonnees_bancaire', nullable:true})
  coordonneesBancaire!: string;


  @Column({ name: 'is_courtier',     
        type: 'smallint', 
        default: 0,
        transformer: new SmallIntBooleanTransformer()
       })
  isCourtier: Boolean=false;

  @Column({ name: 'is_compagnie_assurance',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isCompagnieAssurance: Boolean=false;

  @Column({ name: 'is_reassureur',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isReassureur: Boolean=false;

  @Column({ name: 'is_nous',     
      type: 'smallint', 
      default: 0,
      transformer: new SmallIntBooleanTransformer()
     })
  isNous: Boolean=false;

  @ManyToOne(() => Pays, { nullable: true  , eager:true})
  @JoinColumn({ name: 'pays_id' })
  pays?: Pays;
  @Column({ name: 'pays_id', nullable: true })
  paysId?: number;



  @OneToMany(() => Contact, (contact) => contact.acteur)
  contacts!: Contact[];

  // Un Acteur peut avoir +sieurs cessionLegales (FAC et TRAITE)
  @OneToMany(() => CessionLegale, (cl) => cl.acteur , {eager:false})
  cessionLegales!: CessionLegale[];

  // la liste des sinistres d'un acteur
  @OneToMany(() => SinistreActeur, (sa) => sa.acteur)
  sinistreActeurs!: SinistreActeur[];
}
