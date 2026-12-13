// Что делает: сценарий станции Кузницы для todo-ts — задачи добавляются, фильтры All / Active / Done показывают нужное.
// Запускает его WorldForge/station/scripts/lib/scenarios.mjs в Chromium и Safari (WebKit) на собранном сайте (dist);
// путь задан в forge.json. Контракт: run({ browser, siteUrl, check, watch }); check(условие, 'что не так').

const TASKS = ['Buy bread', 'Call mom', 'Do homework'];

export default [
  {
    id: 'filters',
    title: 'Три задачи, одна выполнена: Active → Done → All',
    async run({ browser, siteUrl, check, watch }) {
      const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
      const page = await context.newPage();
      const errors = watch(page);
      await page.goto(`${siteUrl}/index.html`, { waitUntil: 'load' });
      const filter = (name) => page.getByRole('button', { name, exact: true });
      const boxes = page.getByRole('checkbox');
      const pressed = async (name) => (await filter(name).getAttribute('aria-pressed')) === 'true';

      // 1. Три задачи: «Add task» открывает поле, Enter сохраняет
      for (const text of TASKS) {
        await page.getByRole('button', { name: 'Add task' }).click();
        const field = page.getByRole('textbox', { name: 'Task text' });
        await field.fill(text);
        await field.press('Enter');
      }
      check((await boxes.count()) === 3, `задач на экране: ${await boxes.count()} вместо 3`);
      check(await pressed('All'), 'при загрузке фильтр «All» не отмечен выбранным');

      // 2. Первая задача выполнена
      await boxes.first().check();
      check(/2 left/.test(await page.locator('.counter').textContent()), 'счётчик не показал «2 left»');

      // 3. Active — две невыполненные; Done — одна выполненная; All — снова три
      await filter('Active').click();
      check((await boxes.count()) === 2 && await pressed('Active') && !(await pressed('All')), 'Active: не две задачи или кнопка не выбрана');
      await filter('Done').click();
      check((await boxes.count()) === 1 && await boxes.first().isChecked() && await pressed('Done'), 'Done: не одна выполненная задача или кнопка не выбрана');
      await filter('All').click();
      check((await boxes.count()) === 3 && await pressed('All') && !(await pressed('Done')), 'All: не три задачи или кнопка не выбрана');
      check(!errors.length, `ошибки страницы: ${errors.join('; ')}`);
      await context.close();
    },
  },
];
