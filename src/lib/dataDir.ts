import path from 'path'

/** The one folder that must survive a deploy: database plus uploaded photos. */
export const dataDir = path.resolve(process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || './data')

/** True on Railway when nothing would survive the next deploy. */
export const dataWouldBeLost = Boolean(process.env.RAILWAY_ENVIRONMENT_NAME) && !process.env.RAILWAY_VOLUME_MOUNT_PATH
