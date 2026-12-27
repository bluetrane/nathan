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

    // Close-ups drift inside their frames, as if you were leaning past the canvas.
    const frames = [...document.querySelectorAll('.closeups .window')]
    let queued = false
    const drift = () => {
      queued = false
      for (const f of frames) {
        const b = f.getBoundingClientRect()
        if (!b.height || b.bottom < 0 || b.top > innerHeight) continue
        const p = (innerHeight - b.top) / (innerHeight + b.height)
        f.firstElementChild.style.transform = `translate3d(0, ${(-13.7 * p).toFixed(2)}%, 0)`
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

  // A note is sent without leaving the page: the form stays, and the thank-you opens over it.
  const thanks = document.querySelector('.thanks')
  const thank = (mailed) => {
    thanks.querySelector('.mailed').hidden = !mailed
    thanks.removeAttribute('open')
    thanks.showModal()
  }
  if (thanks) {
    thanks.addEventListener('click', (e) => { if (e.target === thanks) thanks.close() })
    if (thanks.open) {
      thank(new URLSearchParams(location.search).get('sent') === 'mail')
      history.replaceState(null, '', location.pathname)
    }
  }

  document.querySelectorAll('form[data-inquire]').forEach((form) => {
    const button = form.querySelector('button')
    const problem = form.querySelector('.problem')
    const label = button.textContent
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      if (button.disabled) return
      button.disabled = true
      button.textContent = 'Sending…'
      problem.textContent = ''
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        const said = await res.json().catch(() => ({}))
        if (res.ok) {
          form.reset()
          thank(said.mailed)
        } else problem.textContent = said.problem || 'Your note could not be sent. Please try again in a moment.'
      } catch {
        problem.textContent = 'Your note could not be sent. Please check your connection and try again.'
      }
      button.disabled = false
      button.textContent = label
    })
  })
}
