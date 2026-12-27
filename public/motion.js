// Quiet motion for the public site. Everything is readable without it.
{
  const root = document.documentElement
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  if (!calm.matches && 'IntersectionObserver' in window) {
    root.classList.add('motion')

    // Words and pictures settle into place once, as they come into view.
    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('in')
        reveal.unobserve(e.target)
      }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el))

    // The room dims while the night scenes hold the middle of the screen.
    const dim = new IntersectionObserver(
      (entries) => entries.forEach((e) => root.classList.toggle('dim', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-night]').forEach((el) => dim.observe(el))

    // Close-ups drift inside their frames, as if you were leaning past the canvas.
    const frames = [...document.querySelectorAll('.closeups .window')]
    let queued = false
    const drift = () => {
      queued = false
      for (const f of frames) {
        const b = f.getBoundingClientRect()
        if (!b.height || b.bottom < 0 || b.top > innerHeight) continue
        const p = (innerHeight - b.top) / (innerHeight + b.height)
        f.firstElementChild.style.transform = `translate3d(0, ${(-19.3 * p).toFixed(2)}%, 0)`
      }
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(drift) } }
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    drift()
    calm.addEventListener('change', () => location.reload())
  }

  document.querySelectorAll('.slides').forEach((s) => {
    const list = s.querySelector('[data-slides]')
    s.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]')
      if (go) list.scrollBy({ left: go.dataset.go * list.clientWidth * 0.7, behavior: calm.matches ? 'auto' : 'smooth' })
    })
  })
}
