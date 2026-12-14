// echeance-pmd.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrudService } from '../../common/crud/crud.service';
import { EcheancePmd } from '../entities/echeance-pmd.entity';
import { Quittance } from 'src/quittances/entities/quittance.entity';
import Decimal from 'decimal.js';
import { failure } from 'src/common/helper/response.helper';

@Injectable()
export class EcheancePmdService extends CrudService<EcheancePmd> {
  constructor(
    @InjectRepository(EcheancePmd) repository: Repository<EcheancePmd>,
    @InjectRepository(Quittance) private quittanceRepo: Repository<Quittance>,
  ) {
    super(repository);
  }

  // ✅ Surcharge de la création
  async create(data: any): Promise<EcheancePmd> {
    await this.validateBusinessRules(data.quittanceId, data.prime, null);
    return super.create(data);
  }

  // ✅ Surcharge de la modification
  async update(id: number, data: any): Promise<EcheancePmd> {
    await this.validateBusinessRules(data.quittanceId, data.prime, id);
    return super.update(id, data);
  }

  // ✅ Méthode de validation des règles métier
  private async validateBusinessRules(quittanceId: number, newPrime: Decimal | number | string, currentEcheanceId: number | null) {
    if (!quittanceId) {
      throw new BadRequestException(failure('L\'ID de la quittance est requis.'));
    }

    const quittance = await this.quittanceRepo.findOne({ where: { id: quittanceId } });
    if (!quittance) {
      throw new BadRequestException(failure('Quittance introuvable.'));
    }

    // Récupérer les échéances existantes pour cette quittance
    const existingEcheances = await this.repository.find({
      where: { quittance: { id: quittanceId } }
    });

    // 1. Validation du Nombre d'Échéances
    const isUpdate = currentEcheanceId !== null;
    const totalEcheances = isUpdate ? existingEcheances.length : existingEcheances.length + 1;
    
    // ⚠️ Adaptez 'nombreEcheances' selon le nom exact de la propriété dans votre entité Quittance
    const maxEcheances = (quittance as any).nombreEcheancePmd ?? 0; 
    if (totalEcheances > maxEcheances) {
      throw new BadRequestException( failure(
        `Le nombre d'échéances ne peut pas dépasser ${maxEcheances}.`));
    }

    // 2. Validation du Cumul des Primes
    let sumPrime = new Decimal(0);
    for (const e of existingEcheances) {
      if (isUpdate && e.id === currentEcheanceId) continue; // Ignorer l'échéance en cours de modification
      sumPrime = sumPrime.plus(e.prime || 0);
    }
    sumPrime = sumPrime.plus(newPrime || 0);

    // ⚠️ Adaptez 'estimationPrime' selon le nom exact de la propriété dans votre entité Quittance
    const maxPrime = new Decimal((quittance as any).estimationPrime ?? 0);
    if (sumPrime.greaterThan(maxPrime)) {
      throw new BadRequestException(failure(`Le cumul des primes (${sumPrime.toFixed(2)}) dépasse l'estimation de prime (${maxPrime.toFixed(2)}).`));
    }
  }



  /**
   * Génère automatiquement les échéances PMD pour une quittance donnée.
   * Chaque échéance tombe le 1er du mois, réparties proportionnellement sur l'année.
   *
   * @param numeroDuMois Mois de la 1ère échéance (1 = janvier, 12 = décembre)
   * @param quittanceId  ID de la quittance
   * @returns Les échéances créées
   */

  async genererEcheancesPmd(   
    quittanceId: number,
    numeroDuMois: number,
  ): Promise<EcheancePmd[]> {
    // 1. Validation du mois
    if (numeroDuMois < 1 || numeroDuMois > 12) {
      throw new BadRequestException(failure('Le numéro du mois doit être compris entre 1 et 12.'));
    }

    // 2. Récupération de la Quittance avec ses tranches
    const quittance = await this.quittanceRepo.findOne({
      where: { id: quittanceId },
      relations: ['quittanceTranches'],
    });

    if (!quittance) {
      throw new NotFoundException(failure(`La quittance avec l'ID ${quittanceId} est introuvable.`));
    }

    // Note: J'ai remis 'nombreEcheancePmd' selon votre première description.
    const nombreEcheance = quittance.nombreEcheancePmd ; 
    
    if (!nombreEcheance || nombreEcheance <= 0) {
      throw new BadRequestException(
        failure(`Le nombre d'échéances PMD de la quittance ${quittanceId} est invalide.`),
      );
    }

    // 3. Calcul de la prime totale (cumul des primeTranche) AVEC DECIMAL
    let totalPrimeDecimal = new Decimal(0);
    for (const t of quittance.quittanceTranches) {
      totalPrimeDecimal = totalPrimeDecimal.plus(t.primeTranche);
    }

    if (totalPrimeDecimal.lte(0)) { // lte = Less Than or Equal
      throw new BadRequestException(
        failure(`La prime totale de la quittance ${quittanceId} est nulle ou négative.`),
      );
    }

    // 4. Suppression des anciennes échéances pour régénération propre
    await this.repository.delete({ quittance: { id: quittanceId } });

    // 5. Préparation des calculs avec Decimal
    const nombreEcheanceDecimal = new Decimal(nombreEcheance);
    
    // Division et arrondi financier standard (ROUND_HALF_UP) à 2 décimales
    const montantBase = totalPrimeDecimal
      .div(nombreEcheanceDecimal)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
      
    const intervalleMois = 12 / nombreEcheance;
   // const anneeDepart = new Date().getFullYear(); // Ou quittance.dateEffet.getFullYear()
   //const anneeDepart = quittance.dateEffet ? quittance.dateEffet.getFullYear() :  new Date().getFullYear();
    const dateEffet = this.toDate(quittance.dateEffet);
    const anneeDepart = dateEffet
      ? dateEffet.getFullYear()
      : new Date().getFullYear();

    const echeancesToSave: EcheancePmd[] = [];
    let montantCumule = new Decimal(0);

    // 6. Génération des échéances
    for (let i = 0; i < nombreEcheance; i++) {
      // --- CALCUL DE LA DATE ---
      const decalage = Math.round(i * intervalleMois);
      const moisTotal = (numeroDuMois - 1) + decalage;
      const anneeCalculee = anneeDepart + Math.floor(moisTotal / 12);
      const moisCalcule = (moisTotal % 12) + 1; // 1 à 12

      const dateEcheance = new Date(anneeCalculee, moisCalcule - 1, 1, 0, 0, 0, 0);

      // --- CALCUL DU MONTANT AVEC DECIMAL ---
      let montantEcheance: Decimal;
      
      if (i === nombreEcheance - 1) {
        // La dernière échéance absorbe l'écart d'arrondi : Total - Cumul
        montantEcheance = totalPrimeDecimal
          .minus(montantCumule)
          .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
      } else {
        montantEcheance = montantBase;
        montantCumule = montantCumule.plus(montantBase); // Addition Decimal, pas '+'
      }

      // --- CRÉATION DE L'ENTITÉ ---
      const nouvelleEcheance = new EcheancePmd();
      nouvelleEcheance.quittanceId = quittance.id;
      nouvelleEcheance.dateEcheance = dateEcheance;
      
      // ⚠️ IMPORTANT TYPEORM : 
      // Selon la définition de votre entité, TypeORM attend souvent un 'number' ou un 'string' 
      // pour les colonnes de type 'decimal' ou 'numeric'. 
      // Utilisez .toNumber() ou .toString() pour éviter les erreurs de sérialisation.
      nouvelleEcheance.prime = montantEcheance; // ou .toString() si votre colonne est de type string      
      nouvelleEcheance.numeroTranche = i + 1;
      nouvelleEcheance.periode = `Période N°${i + 1}` ;
      nouvelleEcheance.deviseId = quittance.deviseId;
      nouvelleEcheance.coursDevise = quittance.coursDevise;

      echeancesToSave.push(nouvelleEcheance);
    }//for (let i = 0; i < nombreEcheance; i++)

    // 7. Sauvegarde groupée (plus performant)
    return await this.repository.save(echeancesToSave);
  }


  private  toDate(value) {
        if (!value) return null;
        if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
        if (typeof value === 'string' || typeof value === 'number') {
          const d = new Date(value);
          return isNaN(d.getTime()) ? null : d;
        }
        return null;
  }
}