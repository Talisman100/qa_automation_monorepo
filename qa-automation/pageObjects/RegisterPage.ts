import { type Locator, type Page } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly termsCheckbox: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.repeatPasswordInput = page.locator('#repeatPassword');
    this.termsCheckbox = page.locator('#terms');

    this.createAccountButton = page.getByRole('button', {
      name: 'Create account',
      exact: true,
    });
  }

  async open(): Promise<void> {
    await this.page.goto('/auth/register');
  }

  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async fillRepeatPassword(password: string): Promise<void> {
    await this.repeatPasswordInput.fill(password);
  }

  async acceptTerms(): Promise<void> {
    await this.termsCheckbox.check();
  }

  async submit(): Promise<void> {
    await this.createAccountButton.click();
  }
}