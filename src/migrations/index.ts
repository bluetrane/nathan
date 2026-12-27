import * as migration_20261227_152705_initial from './20261227_152705_initial';

export const migrations = [
  {
    up: migration_20261227_152705_initial.up,
    down: migration_20261227_152705_initial.down,
    name: '20261227_152705_initial'
  },
];
