import { cms } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET() {
  await (await cms()).count({ collection: 'users' })
  return new Response('ok')
}
