import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quittance } from '../entities/quittance.entity';
import Decimal from 'decimal.js';
import { formatDecimal, formatDate } from 'src/common/utilitaire/formatters';
import { QuittancePdfContext } from 'src/pdf/interfaces/pdf-context.interface';

@Injectable()
export class QuittancePdfContextService {
  constructor(
    @InjectRepository(Quittance)
    private readonly quittanceRepository: Repository<Quittance>,
  ) {}

  /**
   * Prépare le contexte complet pour la génération PDF
   */
  async buildContext(quittanceId: number): Promise<QuittancePdfContext> {
    const quittance = await this.loadQuittanceWithRelations(quittanceId);
    
    if (!quittance) {
      throw new NotFoundException(`Quittance ${quittanceId} introuvable`);
    }

    const natureOffre = quittance.police.natureOffre;
    const totals = this.calculateTotals(quittance);

    return {
      quittance: this.formatQuittanceData(quittance),
      isProportionnelle: natureOffre?.isProportionnelle,
      isQuotePart: natureOffre?.isQuotePart,
      isEdp: natureOffre?.isEdp,
      isFacultative: natureOffre?.isFacultative,
      isFacObligatoire: natureOffre?.isFacObligatoire,
      isXs: natureOffre?.isXs,
      ...totals,
      dateGeneration: new Date().toLocaleDateString('fr-FR'),
    };
  }

  private async loadQuittanceWithRelations(id: number): Promise<Quittance | null> {
    return this.quittanceRepository.findOne({
      where: { id },
      relations: [
        'police',
        'police.natureOffre',
        'police.sousBranche',
        'police.acteurCedante',
        'police.acteurCourtier',
        'devise',
        'mouvement',
        'echeancesPmd',
        'echeancesPmd.devise',
        'quittanceTranches',
        'quittanceTranches.quittancePlacements',
        'quittanceTranches.quittancePlacements.naturePlacement',
        'quittanceTranches.quittancePlacements.acteur',
        'quittancePlacements',
        'quittancePlacements.naturePlacement',
        'quittancePlacements.acteur',
      ],
    });
  }

  private calculateTotals(quittance: Quittance) {
    const totalEstimationPrime = (quittance.quittancePlacements ?? [])
      .reduce((sum, p) => sum.plus(p.estimationPrime ?? 0), new Decimal(0));

    const totalPrimeTranche = (quittance.quittanceTranches ?? [])
      .reduce((sum, t) => sum.plus(t.primeTranche ?? 0), new Decimal(0));

    const totalPrimeCedee = (quittance.quittancePlacements ?? [])
      .reduce((sum, p) => sum.plus(p.primeCedee ?? 0), new Decimal(0));

    const totalPrimeNette = (quittance.quittancePlacements ?? [])
      .reduce((sum, p) => sum.plus(p.primeNette ?? 0), new Decimal(0));

    const totalPrimeEcheancePmd = (quittance.echeancesPmd ?? [])
      .reduce((sum, p) => sum.plus(p.prime ?? 0), new Decimal(0));

    return {
      totalEstimationPrime: formatDecimal(totalEstimationPrime),
      totalPrimeTranche: formatDecimal(totalPrimeTranche),
      totalPrimeCedee: formatDecimal(totalPrimeCedee),
      totalPrimeNette: formatDecimal(totalPrimeNette),
      totalPrimeEcheancePmd: formatDecimal(totalPrimeEcheancePmd),
    };
  }

  private formatQuittanceData(quittance: Quittance) {
    return {
      ...quittance,
      // Capitaux
      capitaux: formatDecimal(quittance.capitaux),
      lci: formatDecimal(quittance.lci),
      smp: formatDecimal(quittance.smp),
      conservation: formatDecimal(quittance.conservation),
      capacite: formatDecimal(quittance.capacite),
      portee: formatDecimal(quittance.portee),
      priorite: formatDecimal(quittance.priorite),
      // Primes
      estimationPrime: formatDecimal(quittance.estimationPrime),
      primeBrute: formatDecimal(quittance.primeBrute),
      primeNette: formatDecimal(quittance.primeNette),
      primeCedee: formatDecimal(quittance.primeCedee),
      // Taux
      coursDevise: formatDecimal(quittance.coursDevise),
      tauxCedante: formatDecimal(quittance.tauxCedante),
      tauxAccepte: formatDecimal(quittance.tauxAccepte),
      tauxCommission: formatDecimal(quittance.tauxCommission),
      // Dates
      dateEmissionFormatee: formatDate(quittance.dateEmission),
      dateEffetFormatee: formatDate(quittance.dateEffet),
      dateEcheanceFormatee: formatDate(quittance.dateEcheance),
      // Tranches
      quittanceTranches: this.formatTranches(quittance.quittanceTranches ?? []),
      // Placements
      quittancePlacements: this.formatPlacements(quittance.quittancePlacements ?? []),
      // Échéances PMD
      echeancesPmd: this.formatEcheancesPmd(quittance.echeancesPmd ?? []),
    };
  }

  private formatTranches(tranches: any[]) {
    return tranches.map((t) => {
      const placements = t.quittancePlacements ?? [];
      const totalPrimeCedee = placements.reduce(
        (sum, p) => sum.plus(p.primeCedee ?? 0),
        new Decimal(0),
      );
      const totalPrimeNette = placements.reduce(
        (sum, p) => sum.plus(p.primeNette ?? 0),
        new Decimal(0),
      );

      return {
        ...t,
        priorite: formatDecimal(t.priorite),
        portee: formatDecimal(t.portee),
        estimationPrime: formatDecimal(t.estimationPrime),
        tauxPrime: formatDecimal(t.tauxPrime),
        primeTranche: formatDecimal(t.primeTranche),
        totalPrimeCedee: formatDecimal(totalPrimeCedee),
        totalPrimeNette: formatDecimal(totalPrimeNette),
        quittancePlacements: this.formatPlacements(placements),
      };
    });
  }

  private formatPlacements(placements: any[]) {
    return placements.map((p) => ({
      ...p,
      estimationPrime: formatDecimal(p.estimationPrime),
      primeBrute: formatDecimal(p.primeBrute),
      primeCedee: formatDecimal(p.primeCedee),
      primeNette: formatDecimal(p.primeNette),
      commissionFixe: formatDecimal(p.commissionFixe),
      tauxCession: formatDecimal(p.tauxCession),
    }));
  }

  private formatEcheancesPmd(echeances: any[]) {
    return echeances.map((p) => ({
      ...p,
      dateEcheance: formatDate(p.dateEcheance),
      prime: formatDecimal(p.prime),
    }));
  }
}