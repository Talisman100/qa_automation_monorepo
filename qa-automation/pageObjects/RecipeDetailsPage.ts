import type { Page, Locator } from '@playwright/test';

export class RecipeDetailsPage {
  readonly page: Page;
  readonly title: Locator;
  readonly generalInformationHeading: Locator;
  readonly aboutHeading: Locator;
  readonly ingredientsHeading: Locator;
  readonly preparationHeading: Locator;
  readonly saveButton: Locator;
  readonly removeButton: Locator;
  readonly noPhotoMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    this.title = page.getByRole('heading', {
      level: 1,
    });

    this.generalInformationHeading = page.getByRole(
      'heading',
      {
        name: 'General information:',
        exact: true,
      }
    );

    this.aboutHeading = page.getByRole('heading', {
      name: 'About recipe',
      exact: true,
    });

    this.ingredientsHeading = page.getByRole(
      'heading',
      {
        name: 'Ingredients:',
        exact: true,
      }
    );

    this.preparationHeading = page.getByRole(
      'heading',
      {
        name: 'Preparation steps:',
        exact: true,
      }
    );

    this.saveButton = page.getByRole('button', {
      name: 'Save',
      exact: true,
    });

    this.removeButton = page.getByRole('button', {
      name: 'Remove',
      exact: true,
    });

    this.noPhotoMessage = page.getByText(
      'no photo available',
      { exact: true }
    );
  }

  async open(recipeId: number): Promise<void> {
    await this.page.goto(`/recipes/${recipeId}`);
  }

  recipeHeading(title: string): Locator {
    return this.page.getByRole('heading', {
      level: 1,
      name: title,
      exact: true,
    });
  }

  category(value: string): Locator {
    return this.page.getByText(
      `Category: ${value}`,
      { exact: true }
    );
  }

  cookingTime(value: string): Locator {
    return this.page.getByText(
      `Cooking Time: ${value} minutes`,
      { exact: true }
    );
  }

  calories(value: number): Locator {
    return this.page.getByText(
      `Caloric content: ${value} calories`,
      { exact: true }
    );
  }

  description(value: string): Locator {
    return this.page.getByText(value, {
      exact: true,
    });
  }

  ingredient(
    name: string,
    measure: string
  ): Locator {
    return this.page.getByRole('listitem').filter({
      hasText: `‧ ${name} — ${measure}`,
    });
  }

  preparationStep(value: string): Locator {
    return this.page.getByText(value, {
      exact: true,
    });
  }

  recipeImage(title: string): Locator {
    return this.page.getByRole('img', {
      name: title,
      exact: true,
    });
  }

  async saveToFavorites(): Promise<void> {
    await this.saveButton.click();
  }

  async removeFromFavorites(): Promise<void> {
    await this.removeButton.click();
  }
}