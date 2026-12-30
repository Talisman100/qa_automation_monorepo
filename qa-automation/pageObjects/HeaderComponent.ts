import type { Page, Locator } from '@playwright/test';

export class HeaderComponent {
  readonly page: Page;
  readonly navigation: Locator;
  readonly recipesLink: Locator;
  readonly loginLink: Locator;
  readonly registerLink: Locator;
  readonly profileLink: Locator;
  readonly addRecipeLink: Locator;
  readonly logoutButton: Locator;
  readonly logoutDialog: Locator;
  readonly logoutHeading: Locator;
  readonly cancelLogoutButton: Locator;
  readonly confirmLogoutButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.navigation = page.getByRole('navigation').filter({
      has: page.getByRole('link', {
        name: 'Recipes',
        exact: true,
      }),
    }).filter({ visible: true });

    this.recipesLink = this.navigation.getByRole('link', {
      name: 'Recipes',
      exact: true,
    });

    this.loginLink = this.navigation.getByRole('link', {
      name: 'Log in',
      exact: true,
    });

    this.registerLink = this.navigation.getByRole('link', {
      name: 'Register',
      exact: true,
    });

    this.profileLink = this.navigation.getByRole('link', {
      name: 'My Profile',
      exact: true,
    });

    this.addRecipeLink = this.navigation.getByRole('link', {
      name: 'Add Recipe',
      exact: true,
    });

    // The logout icon button has no accessible name.
    this.logoutButton = this.navigation.locator(
      'button:has(svg use[href$="#icon-logout"])'
    );

    this.logoutDialog = page.getByRole('dialog');

    this.logoutHeading = this.logoutDialog.getByRole(
      'heading',
      { name: 'Are you sure?', exact: true }
    );

    this.cancelLogoutButton = this.logoutDialog.getByRole(
      'button',
      { name: 'Cancel', exact: true }
    );

    this.confirmLogoutButton = this.logoutDialog.getByRole(
      'button',
      { name: 'Log out', exact: true }
    );
  }

  userName(name: string): Locator {
    return this.navigation.getByText(name, {
      exact: true,
    });
  }

  async openLogin(): Promise<void> {
    await this.loginLink.click();
  }

  async openProfile(): Promise<void> {
    await this.profileLink.click();
  }

  async openAddRecipe(): Promise<void> {
    await this.addRecipeLink.click();
  }

  async openLogoutDialog(): Promise<void> {
    await this.logoutButton.click();
  }

  async cancelLogout(): Promise<void> {
    await this.cancelLogoutButton.click();
  }

  async confirmLogout(): Promise<void> {
    await this.confirmLogoutButton.click();
  }

  async logout(): Promise<void> {
    await this.openLogoutDialog();
    await this.confirmLogout();
  }
}