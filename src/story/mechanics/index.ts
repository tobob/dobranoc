/**
 * The mechanics library (docs/scenarios/WORLD.md §3): one component per mechanic, each driven only by its step's
 * (normalised) params. `sound` and `memory` are played as `find` until they are built (tools/scenarios/normalize.mjs
 * maps them); a mechanic the engine does not know makes its variant unplayable (it is never offered).
 */
import type { ComponentType } from 'react';

import type { MechanicProps } from '../stage/api';
import type { CanonStep } from '../types';
import { Choose } from './Choose';
import { Count } from './Count';
import { Find } from './Find';
import { Lights } from './Lights';
import { Match } from './Match';
import { Say } from './Say';
import { Sequence } from './Sequence';
import { Sort } from './Sort';
import { Stroke } from './Stroke';
import { Touch } from './Touch';
import { Tuck } from './Tuck';

export const MECHANIC_VIEWS: Record<CanonStep['mechanic'], ComponentType<MechanicProps>> = {
  say: Say,
  tuck: Tuck,
  choose: Choose,
  find: Find,
  hide: Find,
  count: Count,
  match: Match,
  sort: Sort,
  sequence: Sequence,
  stroke: Stroke,
  lights: Lights,
  touch: Touch,
};
