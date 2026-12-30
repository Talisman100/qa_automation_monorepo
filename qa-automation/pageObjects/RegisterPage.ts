import type { Locator, Page } from '@playwright/test';
import type { RegisterRequest } from '../types/api';

export class RegisterPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly termsCheckbox: Locator;
  readonly createAccountButton: Locator;
  readonly nameRequiredError: Locator;

  constructor(page: Page) {
    this.page = page;

    this.heading = page.getByRole('heading', {
      name: 'Register',
      exact: true,
    });

    this.nameInput = page.getByLabel(
      'Enter your name',
      { exact: true }
    );

    this.emailInput = page.getByLabel(
      'Enter your email address',
      { exact: true }
    );

    this.passwordInput = page.getByLabel(
      'Create a strong password',
      { exact: true }
    );

    this.repeatPasswordInput = page.getByLabel(
      'Repeat your password',
      { exact: true }
    );

    this.termsCheckbox = page.getByRole('checkbox', {
      name: 'I agree to the Terms of Service and Privacy Policy',
      exact: true,
    });

    this.createAccountButton = page.getByRole('button', {
      name: 'Create account',
      exact: true,
    });

    this.nameRequiredError = page.getByText(
      'Name is required',
      { exact: true }
    );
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

  async register(user: RegisterRequest): Promise<void> {
    await this.fillName(user.name);
    await this.fillEmail(user.email);
    await this.fillPassword(user.password);
    await this.fillRepeatPassword(user.password);
    await this.acceptTerms();
    await this.submit();
  }
}