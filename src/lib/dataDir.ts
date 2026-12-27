import path from 'path'

/** The one folder that must survive a deploy: database plus uploaded photos. */
export const dataDir = path.resolve(process.env.DATA_DIR || './data')
