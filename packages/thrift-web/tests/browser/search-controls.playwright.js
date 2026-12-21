async function auditSearchControls(
  page,
  origin = 'https://web.thrift-commerce.workers.dev',
) {
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const trigger = page.getByRole('button', { name: 'Search products' })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('searchbox')
  await page.keyboard.press('Tab')
  await dialog.focus()
  if (
    await dialog.evaluate((el) => getComputedStyle(el).outlineStyle !== 'none')
  ) {
    throw new Error('The dialog container itself has a focus outline')
  }
  if (await dialog.getByRole('link', { name: /dress/i }).count()) {
    throw new Error('The empty query should not display product results')
  }
  await input.fill('dress')
  await dialog.getByRole('link', { name: /dress/i }).first().waitFor()
  await dialog
    .getByRole('button', { name: 'Clear search', exact: true })
    .click({ timeout: 5000 })
  if ((await input.inputValue()) !== '' || !(await dialog.isVisible())) {
    throw new Error('Clearing the query must keep the dialog open')
  }
  await input.fill('shirt')
  if (
    await input.evaluate((el) => getComputedStyle(el).outlineStyle !== 'none')
  ) {
    throw new Error('The search field has a second focus outline')
  }
  if ((await dialog.getByRole('button', { name: /close/i }).count()) !== 1) {
    throw new Error('Expected one close button in the search dialog')
  }
  const close = dialog.getByRole('button', { name: 'Close', exact: true })
  const icon = await close.locator('svg').boundingBox()
  if (!icon || icon.width < 24 || icon.height < 24) {
    throw new Error('Expected the large dialog close icon')
  }
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  if (!(await trigger.evaluate((el) => el === document.activeElement))) {
    throw new Error('Closing search must restore focus to its trigger')
  }
}
