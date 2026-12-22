import { BasePage } from './BasePage.js';

// Turns "Sauce Labs Backpack" into "sauce-labs-backpack" (used in saucedemo's data-test ids)
const toSlug = (name) => name.toLowerCase().replace(/\s+/g, '-');

export class InventoryPage extends BasePage {
  constructor(page) {
    super(page);
    this.items = page.locator('.inventory_item');
    this.itemNames = page.locator('.inventory_item_name');
    this.itemPrices = page.locator('.inventory_item_price');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
  }

  async open() {
    await this.goto('/inventory.html');
  }

  async addToCart(productName) {
    await this.page.locator(`[data-test="add-to-cart-${toSlug(productName)}"]`).click();
  }

  async removeFromCart(productName) {
    await this.page.locator(`[data-test="remove-${toSlug(productName)}"]`).click();
  }

  /** value: 'az' | 'za' | 'lohi' | 'hilo' */
  async sortBy(value) {
    await this.sortDropdown.selectOption(value);
  }

  async getProductNames() {
    return this.itemNames.allTextContents();
  }

  async getProductPrices() {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  async openProduct(productName) {
    await this.itemNames.filter({ hasText: productName }).click();
  }
}
