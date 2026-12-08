/** `say`: nothing to do — the stage already said the lines (and tells the fact after). */
import { useEffect } from 'react';

import type { MechanicProps } from '../stage/api';

export function Say({ onDone }: MechanicProps) {
  useEffect(() => onDone(), [onDone]);
  return null;
}
