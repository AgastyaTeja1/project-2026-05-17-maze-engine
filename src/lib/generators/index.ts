import type { GeneratorType, GenStep, Maze } from '../../types';
import { recursiveBacktracker } from './recursiveBacktracker';
import { primsAlgorithm } from './prims';
import { kruskalsAlgorithm } from './kruskals';
import { wilsonsAlgorithm } from './wilsons';
import { aldousBroder } from './aldousBroder';

export function runGenerator(
  type: GeneratorType,
  width: number,
  height: number
): { maze: Maze; steps: GenStep[] } {
  switch (type) {
    case 'recursive-backtracker':
      return recursiveBacktracker(width, height);
    case 'prims':
      return primsAlgorithm(width, height);
    case 'kruskals':
      return kruskalsAlgorithm(width, height);
    case 'wilsons':
      return wilsonsAlgorithm(width, height);
    case 'aldous-broder':
      return aldousBroder(width, height);
  }
}

export { recursiveBacktracker, primsAlgorithm, kruskalsAlgorithm, wilsonsAlgorithm, aldousBroder };
