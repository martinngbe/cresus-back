import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { SeriesCounter } from './entities/series-counter.entity';
import { SeriesConfig } from './interfaces/series-config.interface';
import { buildSeriesConfig } from './utils/series-builder.util';
import { EntityType } from './enums/series.enums';
import { SeriesContext } from './interfaces/series-config.interface';
import { LogMethod } from 'src/common/decorateur/log-method.decorator';

@Injectable()
export class SeriesService {
  private readonly logger = new Logger(SeriesService.name);

  constructor(
    private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
  ) {}

  /**
   * Retourne le prochain numéro d'une série, de façon atomique.
   *
   * ⚠️ S'exécute DANS la transaction courante (CLS) si elle existe.
   *    → un rollback du métier annule aussi la consommation du numéro (aucun trou).
   *    → si aucune transaction n'est active, withTransaction() en ouvre une.
   *
   * @param config  Résultat de buildSeriesConfig(...)
   * @param year    Année de rattachement (défaut : année courante)
   */
 @LogMethod()
async getNextNumber(
  config: SeriesConfig,
  year: number = new Date().getFullYear(),
): Promise<string> {
  return this.txHost.withTransaction(async () => {
    const tx = this.txHost.tx;
    const repo = tx.getRepository(SeriesCounter);
    console.log(' _____ ___________________________ _____')
    console.log(' _____ SeriesService.getNextNumber _____')
    console.log(' AVANT repo.createQueryBuilder SeriesCounter')
    console.log(' config.seriesKey:',config.seriesKey)
    console.log(' config.prefix:',config.prefix)
    console.log(' config.paddingLength:',config.paddingLength)
    // 1. Création à la volée de la série si elle n'existe pas
    //    upsert() utilise INSERT ... ON CONFLICT DO NOTHING au niveau SQL
    //    → ne corrompt pas la transaction PostgreSQL
    /*
    await repo.upsert(
      {
        seriesKey: config.seriesKey,
        prefix: config.prefix,
        paddingLength: config.paddingLength,
        currentValue: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      ['seriesKey'] // conflict target (colonne sur laquelle vérifier le doublon)
    );
*/
    await repo
      .createQueryBuilder()
      .insert()
      .into(SeriesCounter)
      .values({
        seriesKey: config.seriesKey,
        prefix: config.prefix,
        paddingLength: config.paddingLength,
        currentValue: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .orIgnore()
      .execute();
    // 2. Lecture avec verrou exclusif (SELECT ... FOR UPDATE)
    const counter = await repo.findOne({
      where: { seriesKey: config.seriesKey },
      lock: { mode: 'pessimistic_write' },
    });
    console.log(' APRES repo.createQueryBuilder SeriesCounter')
    console.log(' counter:',counter)
    console.log(' counter.currentValue:',counter?.currentValue)

    if (!counter) {
      throw new InternalServerErrorException(
        `Impossible d'initialiser la série ${config.seriesKey}`,
      );
    }

    // 3. Incrémentation (BIGINT => string côté driver, on cast)
    const nextValue = Number(counter.currentValue) + 1;
    console.log(' _____ AVANT repo.update  nextValue:',nextValue)

    await repo.update(
      { seriesKey: config.seriesKey },
      { currentValue: nextValue },
    );

    // 4. Formatage : PAF-26-00001
    const shortYear = String(year).slice(-2);
    const padded = String(nextValue).padStart(counter.paddingLength, '0');
    const numero = `${counter.prefix}-${shortYear}-${padded}`;
    this.logger.debug(`Série ${config.seriesKey} → ${numero}`);
    console.log(' _____ APRES repo.update  numero:',numero)
    console.log(' _____ ___________________________ _____')
    return numero;
  });
}
  /**
   * Raccourci : build + génération en un appel.
   */
   @LogMethod()
  async nextNumero(
    entityType: EntityType,
    context: SeriesContext,
    year?: number,
  ): Promise<string> {
    const config = buildSeriesConfig(entityType, context);
    return this.getNextNumber(config, year);
  }
}