async function auditHeroCarousel(page, origin = 'http://127.0.0.1:3103') {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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
    await hero
      .locator('[data-active-image] img')
      .evaluate((image) => image.decode())
  }

  await check('Find something worth keeping.', 'Shop all products', '/products')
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
  await check('Find something worth keeping.', 'Shop all products', '/products')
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

async function auditHeroAutoplay(page, origin) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install()
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const hero = page.getByRole('region', { name: 'Featured collections' })
  const pause = hero.getByRole('button', { name: 'Pause slideshow' })
  await pause.waitFor({ timeout: 4000 })
  const secondDot = hero.getByRole('button', { name: /Show slide 2/ })
  const firstDot = hero.getByRole('button', { name: /Show slide 1/ })
  await page.clock.runFor(7000)
  if ((await secondDot.getAttribute('aria-current')) !== 'true') {
    throw new Error('Autoplay did not advance to the second slide')
  }
  await pause.click()
  await page.mouse.move(0, 0)
  await page.clock.runFor(14000)
  if ((await secondDot.getAttribute('aria-current')) !== 'true') {
    throw new Error('Slideshow advanced while paused')
  }
  await firstDot.click()
  if ((await firstDot.getAttribute('aria-current')) !== 'true') {
    throw new Error('The dot did not select its slide')
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await hero.getByRole('button', { name: 'Play slideshow' }).waitFor()
  await page.clock.runFor(14000)
  if ((await firstDot.getAttribute('aria-current')) !== 'true') {
    throw new Error('Reduced motion left autoplay enabled')
  }
}

async function auditHeroTransition(page, origin) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const hero = page.getByRole('region', { name: 'Featured collections' })
  const imageNodes = await hero.locator('img').elementHandles()
  if (imageNodes.length !== 3) {
    throw new Error('Hero images should stay mounted between slide changes')
  }
  await Promise.all(
    imageNodes.map((node) => node.evaluate((img) => img.decode())),
  )
  const before = await hero.boundingBox()
  await hero.getByRole('button', { name: 'Next slide' }).click()
  const incoming = hero.locator('[data-active-image]')
  const fading = await incoming.evaluate((el) =>
    el
      .getAnimations()
      .some((animation) => animation.transitionProperty === 'opacity'),
  )
  if (!fading) {
    throw new Error('The next image should crossfade into view')
  }
  const after = await hero.boundingBox()
  if (before?.height !== after?.height) {
    throw new Error('The hero height changed during the transition')
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await hero.getByRole('button', { name: 'Next slide' }).click()
  if (await incoming.evaluate((el) => el.getAnimations().length)) {
    throw new Error('Reduced motion should disable the image fade')
  }
}

async function auditEditorialLayout(page, origin) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const hero = page.getByRole('region', { name: 'Featured collections' })
  const photo = hero.locator('[data-active-image]')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  const search = nav.getByRole('button', { name: 'Search products' })

  const desktopHero = await hero.boundingBox()
  const desktopPhoto = await photo.boundingBox()
  const desktopTitle = await hero
    .getByRole('heading', { level: 1 })
    .boundingBox()
  if (
    desktopPhoto.width < desktopHero.width * 0.48 ||
    desktopPhoto.x + desktopPhoto.width > desktopTitle.x
  ) {
    throw new Error(
      'The desktop photo and headline need separate, generous columns',
    )
  }
  if ((await search.boundingBox()).width < 250) {
    throw new Error('Desktop search should have a visible field-sized target')
  }

  await page.setViewportSize({ width: 320, height: 800 })
  const mobilePhoto = await photo.boundingBox()
  const title = await hero.getByRole('heading', { level: 1 }).boundingBox()
  if (mobilePhoto.y >= title.y) {
    throw new Error('The collection photograph should lead the mobile hero')
  }
  if (
    !(await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ))
  ) {
    throw new Error('The storefront overflows at 320px')
  }
  if (await nav.getByRole('link', { name: 'Shop', exact: true }).isVisible()) {
    throw new Error('Shop must collapse into Categories in the mobile header')
  }
  const mobileNav = await nav.boundingBox()
  for (const control of [
    nav.getByRole('button', { name: 'Categories' }),
    search,
    nav.getByRole('button', { name: 'Account' }),
    nav.getByRole('button', { name: 'Appearance' }),
    nav.getByRole('link', { name: /Shopping cart/ }),
  ]) {
    const box = await control.boundingBox()
    if (box.width < 44 || box.height < 44 || box.x + box.width > 320) {
      throw new Error('The mobile header must keep its controls reachable')
    }
    if (
      Math.abs(box.y + box.height / 2 - mobileNav.y - mobileNav.height / 2) > 1
    ) {
      throw new Error('The mobile header controls must fit in one row')
    }
  }

  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  if (!(await skip.evaluate((link) => link === document.activeElement))) {
    throw new Error('The first keyboard stop should skip the shared navigation')
  }
  await page.keyboard.press('Enter')
  if (
    !(await page
      .locator('#storefront-content')
      .evaluate((main) => main === document.activeElement))
  ) {
    throw new Error('The skip link must move focus past the header')
  }
}
