import type { Page, Locator } from '@playwright/test';
import * as path from 'node:path';
import type { Recipe } from '../types/recipe';

export class AddRecipePage {
  readonly page: Page;
  readonly addRecipeLink: Locator;
  readonly generalInformationHeading: Locator;
  readonly ingredientsHeading: Locator;
  readonly instructionsHeading: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly cookingTimeInput: Locator;
  readonly caloriesInput: Locator;
  readonly categorySelect: Locator;
  readonly ingredientSelect: Locator;
  readonly ingredientAmountInput: Locator;
  readonly addIngredientButton: Locator;
  readonly instructionsInput: Locator;
  readonly photoInput: Locator;
  readonly photoPreview: Locator;
  readonly publishButton: Locator;
  readonly titleError: Locator;
  readonly descriptionError: Locator;
  readonly cookingTimeError: Locator;
  readonly categoryError: Locator;
  readonly ingredientError: Locator;
  readonly ingredientAmountError: Locator;
  readonly instructionsError: Locator;

  constructor(page: Page) {
    this.page = page;

    this.addRecipeLink = page.getByRole('link', {
      name: 'Add Recipe',
      exact: true,
    });

    this.generalInformationHeading = page.getByRole(
      'heading',
      { name: 'General Information', exact: true }
    );

    this.ingredientsHeading = page.getByRole(
      'heading',
      { name: 'Ingredients', exact: true }
    );

    this.instructionsHeading = page.getByRole(
      'heading',
      { name: 'Instructions', exact: true }
    );

    this.titleInput = page.getByPlaceholder(
      'Enter the name of your recipe',
      { exact: true }
    );

    this.descriptionInput = page.getByPlaceholder(
      'Enter a brief description of your recipe',
      { exact: true }
    );

    this.cookingTimeInput = page.getByPlaceholder(
      '10',
      { exact: true }
    );

    this.caloriesInput = page.getByPlaceholder(
      '150',
      { exact: true }
    );

    this.categorySelect = page.getByRole('combobox', {
      name: /^Category/i,
    });

    this.ingredientSelect = page.getByRole('combobox', {
      name: /^Name/i,
    });

    this.ingredientAmountInput = page.getByPlaceholder(
      '100g',
      { exact: true }
    );

    this.addIngredientButton = page.getByRole('button', {
      name: 'Add new Ingredient',
      exact: true,
    });

    this.instructionsInput = page.getByPlaceholder(
      'Enter the step by step instructions for your recipe',
      { exact: true }
    );

    this.photoInput = page.locator('#photoInput');

    this.photoPreview = page.getByRole('img', {
      name: 'Preview',
      exact: true,
    });

    this.publishButton = page.getByRole('button', {
      name: 'Publish Recipe',
      exact: true,
    });

    this.titleError = this.fieldError(this.titleInput);

    this.descriptionError = this.fieldError(
      this.descriptionInput
    );

    this.cookingTimeError = this.fieldError(
      this.cookingTimeInput
    );

    this.categoryError = page
      .getByTestId('category-dropdown')
      .getByTestId('error-message');

    this.ingredientError = page
      .getByTestId('ingredients-dropdown')
      .getByTestId('error-message');

    this.ingredientAmountError = this.fieldError(
      this.ingredientAmountInput
    );

    this.instructionsError = this.fieldError(
      this.instructionsInput
    );
  }

  private fieldError(input: Locator): Locator {
    return this.page.locator('label')
      .filter({ has: input })
      .getByTestId('error-message');
  }

  async open(): Promise<void> {
    await this.addRecipeLink.click();
  }

  async fillGeneralInformation(
    title: string,
    description: string,
    cookingTime: string,
    calories: string
  ): Promise<void> {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.cookingTimeInput.fill(cookingTime);
    await this.caloriesInput.fill(calories);
  }

  async selectCategory(category: string): Promise<void> {
    await this.categorySelect.fill(category);

    await this.page.getByRole('option', {
      name: category,
      exact: true,
    }).click();
  }

  async addIngredient(
    name: string,
    amount: string
  ): Promise<void> {
    await this.ingredientSelect.fill(name);

    await this.page.getByRole('option', {
      name,
      exact: true,
    }).click();

    await this.ingredientAmountInput.fill(amount);
    await this.addIngredientButton.click();
  }

  ingredientRow(
    name: string,
    amount: string
  ): Locator {
    return this.page.getByRole('row')
      .filter({
        has: this.page.getByRole('cell', {
          name,
          exact: true,
        }),
      })
      .filter({
        has: this.page.getByRole('cell', {
          name: amount,
          exact: true,
        }),
      });
  }

  async fillInstructions(
    instructions: string
  ): Promise<void> {
    await this.instructionsInput.fill(instructions);
  }

  async uploadPhoto(fileName: string): Promise<void> {
    const filePath = path.resolve(
      __dirname,
      '..',
      'test-data',
      fileName
    );

    await this.photoInput.setInputFiles(filePath);
  }

  async publishRecipe(): Promise<void> {
    await this.publishButton.click();
  }

  async fillRecipeForm(recipe: Recipe): Promise<void> {
    await this.uploadPhoto(recipe.photo);

    await this.fillGeneralInformation(
      recipe.title,
      recipe.description,
      recipe.cookingTime,
      recipe.calories
    );

    await this.selectCategory(recipe.category);

    for (const ingredient of recipe.ingredients) {
      await this.addIngredient(
        ingredient.name,
        ingredient.amount
      );
    }

    await this.fillInstructions(recipe.instructions);
  }

  async createRecipe(recipe: Recipe): Promise<void> {
    await this.fillRecipeForm(recipe);
    await this.publishRecipe();
  }
}