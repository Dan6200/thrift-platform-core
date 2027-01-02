async function auditMarketplacePurchase(page, origin) {
  await page.goto(origin + '/products', { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'Shop all products' }).waitFor()
  const browse = page.getByRole('navigation', { name: 'Browse categories' })
  const electronics = browse.getByRole('link', {
    name: 'Electronics',
    exact: true,
  })
  if ((await electronics.getAttribute('href')) !== '/categories/electronics') {
    throw new Error(
      'The catalog should offer direct links to shopping categories',
    )
  }
  await page.locator('main li a[href^="/products/"]').first().waitFor()
  await page.goto(origin + '/products/9', { waitUntil: 'domcontentloaded' })
  const purchase = page.getByRole('region', { name: 'Purchase options' })
  await purchase.getByRole('heading', { name: 'Plush Toy Bear' }).waitFor()
  await purchase.getByText('₦8,338.00').waitFor()
  await purchase
    .getByRole('status')
    .getByText(/in stock|available|out of stock/i)
    .waitFor()
  await purchase.getByRole('button', { name: 'Add To Cart' }).waitFor()
  await purchase.getByRole('button', { name: 'Buy Now' }).waitFor()
  await purchase.getByRole('button', { name: 'Increase quantity' }).waitFor()
  await purchase.getByRole('button', { name: 'Decrease quantity' }).waitFor()
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 812, height: 375 },
    { width: 1440, height: 1000 },
  ]) {
    await page.setViewportSize(viewport)
    if (
      !(await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ))
    ) {
      throw new Error('Product detail should fit ' + viewport.width + 'px')
    }
  }
}
