import { 
  Entity, 
  PrimaryColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index 
} from 'typeorm';

@Entity('series_counters')
export class SeriesCounter {
  @PrimaryColumn({ name:'series_key', type: 'varchar', length: 100 })
  seriesKey!: string;

  @Column({ type: 'varchar', length: 20 })
  prefix!: string;

  @Column({ name:'padding_length', type: 'int', default: 5 })
  paddingLength!: number;

  @Column({  name:'current_value', type: 'bigint', default: 0 })
  currentValue!: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Index()
  description!: string;

  @CreateDateColumn({ name:'created_at', type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ name:'updated_at', type: 'timestamp' })
  updatedAt!: Date;
}