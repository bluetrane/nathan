import * as migration_20261227_152705_initial from './20261227_152705_initial';
import * as migration_20261227_190416_content_blocks from './20261227_190416_content_blocks';
import * as migration_20261227_193058_search_and_sharing from './20261227_193058_search_and_sharing';
import * as migration_20261227_205135_thank_you from './20261227_205135_thank_you';
import * as migration_20261227_205910_thank_you_words from './20261227_205910_thank_you_words';

export const migrations = [
  {
    up: migration_20261227_152705_initial.up,
    down: migration_20261227_152705_initial.down,
    name: '20261227_152705_initial',
  },
  {
    up: migration_20261227_190416_content_blocks.up,
    down: migration_20261227_190416_content_blocks.down,
    name: '20261227_190416_content_blocks',
  },
  {
    up: migration_20261227_193058_search_and_sharing.up,
    down: migration_20261227_193058_search_and_sharing.down,
    name: '20261227_193058_search_and_sharing',
  },
  {
    up: migration_20261227_205135_thank_you.up,
    down: migration_20261227_205135_thank_you.down,
    name: '20261227_205135_thank_you',
  },
  {
    up: migration_20261227_205910_thank_you_words.up,
    down: migration_20261227_205910_thank_you_words.down,
    name: '20261227_205910_thank_you_words'
  },
];
