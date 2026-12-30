import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly loginLink: Locator;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly invalidCredentialsError: Locator;

  constructor(page: Page) {
    this.page = page;

    this.loginLink = page.getByRole('link', {
      name: 'Log in',
      exact: true,
    });

    this.heading = page.getByRole('heading', {
      name: 'Login',
      exact: true,
    });

    this.emailInput = page.getByLabel(
      'Enter your email address',
      { exact: true }
    );

    this.passwordInput = page.getByLabel(
      'Create a strong password',
      { exact: true }
    );

    this.loginButton = page.getByRole('button', {
      name: 'Login',
      exact: true,
    });

    this.invalidCredentialsError = page.getByText(
      'UnauthorizedError',
      { exact: true }
    );
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await this.loginLink.click();
  }

  async login(
    email: string,
    password: string
  ): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}