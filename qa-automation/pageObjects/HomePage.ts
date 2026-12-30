import type { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly heroHeading: Locator;
  readonly catalogHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchError: Locator;
  readonly recipeCount: Locator;
  readonly recipeCards: Locator;
  readonly recipeTitles: Locator;
  readonly noResultsMessage: Locator;
  readonly categoryFilter: Locator;
  readonly ingredientFilter: Locator;
  readonly resetFiltersButton: Locator;
  readonly nextPageButton: Locator;
  readonly previousPageButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.heroHeading = page.getByRole('heading', {
      name: 'Plan, Cook, and Share Your Flavors',
      exact: true,
    });

    this.catalogHeading = page.getByRole('heading', {
      name: 'Recipes',
      exact: true,
    });

    this.searchInput = page.getByPlaceholder(
      'Search recipes',
      { exact: true }
    );

    this.searchButton = page.getByRole('button', {
      name: 'Search',
      exact: true,
    });

    this.searchError = page.getByText(
      'Please enter search query',
      { exact: true }
    );

    this.recipeCount = page.getByText(
      /^\d+\s+recipes?$/
    );

    this.recipeCards = page.getByRole('article');

    this.recipeTitles = this.recipeCards.getByTestId(
      'Recipe title'
    );

    this.noResultsMessage = page.getByText(
      'Sorry, no recipes match your search.',
      { exact: true }
    );

    this.categoryFilter = page.getByTestId(
      'Category dropdown filter'
    );

    this.ingredientFilter = page.getByTestId(
      'Ingredients dropdown filter'
    );

    this.resetFiltersButton = page.getByRole('button', {
      name: 'Reset filters',
      exact: true,
    });

    this.nextPageButton = page.getByRole('button', {
      name: 'next page',
      exact: true,
    });

    this.previousPageButton = page.getByRole('button', {
      name: 'previous page',
      exact: true,
    });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  searchResultsHeading(query: string): Locator {
    return this.page.getByRole('heading', {
      name: `Search Results for “${query}”`,
      exact: true,
    });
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

  private async selectFilter(
    filter: Locator,
    value: string
  ): Promise<void> {
    // React Select uses an off-screen input when
    // isSearchable is false. Click the visible control.
    await filter
      .locator('.custom-select__control')
      .click();

    await filter
      .getByRole('option', {
        name: value,
        exact: true,
      })
      .click();
  }

  async selectCategory(category: string): Promise<void> {
    await this.selectFilter(
      this.categoryFilter,
      category
    );
  }

  async selectIngredient(ingredient: string): Promise<void> {
    await this.selectFilter(
      this.ingredientFilter,
      ingredient
    );
  }

  async resetFilters(): Promise<void> {
    await this.resetFiltersButton.click();
  }

  pageButton(pageNumber: number): Locator {
    return this.page.getByRole('button', {
      name: String(pageNumber),
      exact: true,
    });
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.pageButton(pageNumber).click();
  }

  async goToNextPage(): Promise<void> {
    await this.nextPageButton.click();
  }

  async goToPreviousPage(): Promise<void> {
    await this.previousPageButton.click();
  }

  async openRecipe(title: string): Promise<void> {
    await this.recipeCard(title)
      .getByRole('button', {
        name: 'Learn more',
        exact: true,
      })
      .click();
  }

  favoriteButton(title: string): Locator {
    return this.recipeCard(title).getByRole('button', {
      name: 'Save recipe',
      exact: true,
    });
  }

  async toggleFavorite(title: string): Promise<void> {
    await this.favoriteButton(title).click();
  }
}