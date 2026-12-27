import * as migration_20261227_152705_initial from './20261227_152705_initial';
import * as migration_20261227_190416_content_blocks from './20261227_190416_content_blocks';

export const migrations = [
  {
    up: migration_20261227_152705_initial.up,
    down: migration_20261227_152705_initial.down,
    name: '20261227_152705_initial',
  },
  {
    up: migration_20261227_190416_content_blocks.up,
    down: migration_20261227_190416_content_blocks.down,
    name: '20261227_190416_content_blocks'
  },
];
