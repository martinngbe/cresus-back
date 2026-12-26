// src/common/transformers/smallint-boolean.transformer.ts
import { ValueTransformer } from 'typeorm';

export class SmallIntBooleanTransformer implements ValueTransformer {
  // En base → mémoire (number → boolean)
  from(value: number | null): boolean | null {
    if (value === null || value === undefined) return null;
    return value === 1;
  }

  // Mémoire → base (boolean → number)
  to(value: boolean | null): number | null {
    if (value === null || value === undefined) return null;
    return value ? 1 : 0;
  }
}