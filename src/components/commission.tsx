import { cms } from '@/lib/data'

export async function Steps() {
  const { steps } = await (await cms()).findGlobal({ slug: 'commissions' })
  if (!steps?.length) return null
  return (
    <ol className="steps">
      {steps.map((s) => (
        <li key={s.id} data-reveal>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  )
}

export async function Prices() {
  const { prices, priceNote } = await (await cms()).findGlobal({ slug: 'commissions' })
  if (!prices?.length) return null
  return (
    <>
      <ul className="prices">
        {prices.map((p) => (
          <li key={p.id} data-reveal>
            <h3>{p.name}</h3>
            <p>{[p.detail, p.size].filter(Boolean).join(', ')}</p>
            <strong>{p.price}</strong>
          </li>
        ))}
      </ul>
      {priceNote && <p className="note">{priceNote}</p>}
    </>
  )
}
