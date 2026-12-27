import * as migration_20261227_152705_initial from './20261227_152705_initial';
import * as migration_20261227_154924_home_steps from './20261227_154924_home_steps';

export const migrations = [
  {
    up: migration_20261227_152705_initial.up,
    down: migration_20261227_152705_initial.down,
    name: '20261227_152705_initial',
  },
  {
    up: migration_20261227_154924_home_steps.up,
    down: migration_20261227_154924_home_steps.down,
    name: '20261227_154924_home_steps'
  },
];
