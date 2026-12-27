/**
 * Fills an empty site from a folder that is kept OUTSIDE this public repository.
 *   SEED_DIR=/path/to/seed npm run seed
 * The folder holds content.json plus the photos it names.
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import { loadContent } from '../src/lib/loadContent'

const dir = process.env.SEED_DIR
if (!dir) throw new Error('Set SEED_DIR to the folder that holds content.json')

const content = JSON.parse(fs.readFileSync(path.join(dir, 'content.json'), 'utf8'))
const payload = await getPayload({ config })
payload.logger.info(await loadContent(payload, content, (file) => fs.readFileSync(path.join(dir, file))))
process.exit(0)
