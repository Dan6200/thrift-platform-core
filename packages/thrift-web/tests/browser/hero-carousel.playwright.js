async function auditHeroCarousel(page, origin = 'http://127.0.0.1:3103') {
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const hero = page.getByRole('region', { name: 'Featured collections' })
  const heading = hero.getByRole('heading', { level: 1 })
  const next = hero.getByRole('button', { name: 'Next slide' })
  const previous = hero.getByRole('button', { name: 'Previous slide' })

  await next.waitFor({ timeout: 4000 })
  const check = async (title, cta, href) => {
    if (
      !(await heading.textContent()).replace(/\s+/g, ' ').trim().includes(title)
    ) {
      throw new Error(`Expected hero heading: ${title}`)
    }
    if (
      (await hero.getByRole('link', { name: cta }).getAttribute('href')) !==
      href
    ) {
      throw new Error(`Wrong destination for ${cta}`)
    }
    await hero.locator('img').evaluate((image) => image.decode())
  }

  await check('Find your next favorite.', 'Shop all products', '/products')
  await next.focus()
  await page.keyboard.press('Enter')
  await check(
    'Upgrade your everyday tech.',
    'Explore electronics',
    '/categories/electronics',
  )
  if (!(await next.evaluate((el) => el === document.activeElement))) {
    throw new Error('The next button lost keyboard focus')
  }
  await next.click()
  await check(
    'Make it your style.',
    'Shop women’s fashion',
    '/subcategories/womens-fashion',
  )
  await next.click()
  await check('Find your next favorite.', 'Shop all products', '/products')
  await previous.click()
  await check(
    'Make it your style.',
    'Shop women’s fashion',
    '/subcategories/womens-fashion',
  )
  if (
    !(await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ))
  ) {
    throw new Error('The carousel overflows the viewport')
  }
}
