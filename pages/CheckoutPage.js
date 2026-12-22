import { BasePage } from './BasePage.js';

// Covers all 3 checkout steps: Your Information -> Overview -> Complete
export class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    // Step 1: Your Information
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');
    // Step 2: Overview
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
    // Step 3: Complete
    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  async fillInformation({ firstName = '', lastName = '', postalCode = '' }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }

  /** Reads a "$29.99" style amount from a label such as "Item total: $29.99" */
  static amountFrom(text) {
    return Number(text.split('$')[1]);
  }

  async getSubtotal() {
    return CheckoutPage.amountFrom(await this.subtotalLabel.textContent());
  }

  async getTax() {
    return CheckoutPage.amountFrom(await this.taxLabel.textContent());
  }

  async getTotal() {
    return CheckoutPage.amountFrom(await this.totalLabel.textContent());
  }
}
