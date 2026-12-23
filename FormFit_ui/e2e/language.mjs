export async function chooseLanguage(trigger, code) {
  await trigger.click();
  const listId = await trigger.getAttribute('aria-controls');
  await trigger.page().locator('#' + listId + '-' + code).click();
}
