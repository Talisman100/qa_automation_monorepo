import type { Page, Locator } from '@playwright/test';

export class ProfilePage {
  readonly page: Page;
  readonly profileHeading: Locator;
  readonly myRecipesLink: Locator;
  readonly savedRecipesLink: Locator;
  readonly recipeCards: Locator;
  readonly recipeTitles: Locator;
  readonly recipeCount: Locator;

  constructor(page: Page) {
    this.page = page;

    this.profileHeading = page.getByRole('heading', {
      name: 'My profile',
      exact: true,
    });

    this.myRecipesLink = page.getByRole('link', {
      name: 'My Recipes',
      exact: true,
    });

    this.savedRecipesLink = page.getByRole('link', {
      name: 'Saved Recipes',
      exact: true,
    });

    this.recipeCards = page.getByRole('article');

    this.recipeTitles = this.recipeCards.getByTestId(
      'Recipe title'
    );

    this.recipeCount = page.getByText(
      /^\d+\s+recipes?$/
    );
  }

  async openOwnRecipes(): Promise<void> {
    await this.myRecipesLink.click();
  }

  async openSavedRecipes(): Promise<void> {
    await this.savedRecipesLink.click();
  }

  recipeCard(title: string): Locator {
    return this.recipeCards.filter({
      has: this.page.getByText(title, {
        exact: true,
      }),
    });
  }

  recipeTitle(title: string): Locator {
    return this.recipeCard(title).getByTestId(
      'Recipe title'
    );
  }

  recipeDescription(title: string): Locator {
    return this.recipeCard(title).getByTestId(
      'Recipe description'
    );
  }

  recipeTime(title: string): Locator {
    return this.recipeCard(title).getByTestId(
      'Recipe timebox'
    );
  }

  recipeCalories(title: string): Locator {
    return this.recipeCard(title).getByTestId(
      'Recipe calories'
    );
  }

  async openRecipe(title: string): Promise<void> {
    await this.recipeCard(title)
      .getByRole('button', {
        name: 'Learn more',
        exact: true,
      })
      .click();
  }

  removeFavoriteButton(title: string): Locator {
    return this.recipeCard(title).getByRole(
      'button',
      {
        name: 'Remove from favorites',
        exact: true,
      }
    );
  }

  async removeFavorite(title: string): Promise<void> {
    await this.removeFavoriteButton(title).click();
  }
}