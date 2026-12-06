import { test, expect } from '../../src/fixtures/todomvc';

test.use({ testIdAttribute: 'data-testid' }); // TodoMVC uses data-testid

test.describe('todomvc', () => {
  test('add a todo @smoke', async ({ todoPage }) => {
    await todoPage.add('Buy milk');
    await expect(todoPage.item('Buy milk')).toBeVisible();
    await expect(todoPage.counter).toContainText('1');
  });

  test('complete a todo @regression', async ({ todoPage }) => {
    await todoPage.add('Write tests');
    await todoPage.complete('Write tests');
    await expect(todoPage.item('Write tests')).toHaveClass(/completed/);
  });

  test('delete a todo @regression', async ({ todoPage }) => {
    await todoPage.add('Temporary');
    await todoPage.remove('Temporary');
    await todoPage.expectCount(0);
  });

  test('filter shows only active todos @regression', async ({ todoPage }) => {
    await todoPage.add('Done item');
    await todoPage.add('Open item');
    await todoPage.complete('Done item');
    await todoPage.filter('Active');
    await todoPage.expectCount(1);
    await expect(todoPage.item('Open item')).toBeVisible();
  });
});
