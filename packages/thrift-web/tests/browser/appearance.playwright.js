async function auditAppearance(
  page,
  origin = 'https://web.thrift-commerce.workers.dev',
) {
  const context = await page
    .context()
    .browser()
    .newContext({
      colorScheme: 'light',
      viewport: { width: 320, height: 850 },
    })
  const tab = await context.newPage()
  tab.setDefaultTimeout(8000)
  try {
    await tab.goto(origin)
    const navigation = tab.getByRole('navigation', { name: 'Main navigation' })
    const appearance = navigation.getByRole('button', { name: 'Appearance' })
    await appearance.focus()
    await tab.keyboard.press('Enter')
    await tab.getByRole('menuitemradio', { name: 'Dark' }).click()
    await tab.waitForFunction(() =>
      document.documentElement.classList.contains('dark'),
    )
    await tab.reload()
    await tab.waitForFunction(() =>
      document.documentElement.classList.contains('dark'),
    )
    if (!(await appearance.isVisible()))
      throw new Error('Appearance is hidden on mobile')
    if (
      !(await tab.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ))
    ) {
      throw new Error('The storefront overflows a 320px viewport')
    }

    await appearance.click()
    await tab.getByRole('menuitemradio', { name: 'System' }).click()
    await tab.waitForFunction(() =>
      document.documentElement.classList.contains('light'),
    )
    await tab.emulateMedia({ colorScheme: 'dark' })
    await tab.waitForFunction(() =>
      document.documentElement.classList.contains('dark'),
    )
    return 'Header appearance is keyboard-accessible, persists and follows the system.'
  } finally {
    await context.close()
  }
}
