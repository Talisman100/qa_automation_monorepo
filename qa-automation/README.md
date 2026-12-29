# Tasteorama — QA Automation Final Project

## 1. Project Overview

Tasteorama is a web application that allows users to browse,
search, create, and manage recipes, as well as save recipes
to their favorites.

The final project extends the existing QA automation framework
using Playwright and TypeScript.

The application runs locally using Docker Compose.

- Frontend: http://localhost:5173
- Backend API: http://localhost:4040/api
- Swagger: http://localhost:4040/api-docs

## 2. Initial Project Analysis

Before implementing new automated tests:

- The existing repository was updated.
- A separate final-project branch was created.
- The application was started using Docker Compose.
- Swagger documentation and actual API behavior were explored.
- Existing tests, fixtures, Page Objects, configuration,
  database integration, and CI workflow were reviewed.
- The existing Playwright test suite was executed.

Baseline result: 10 passed, 0 failed.

## 3. Testing Strategy

The project uses two main testing levels:

- API testing for business logic, validation, authentication,
  authorization, and data consistency.
- UI testing for critical user journeys and visible
  application behavior.

API tests will provide broader functional coverage.
UI tests will focus on essential end-to-end scenarios
without unnecessarily duplicating API coverage.

## 4. Risk-Based Prioritization

- P0 — Critical functionality, authentication, authorization,
  and core recipe management.
- P1 — Important functionality, search, filters, pagination,
  favorites, and user session management.
- P2 — Lower-risk functionality and additional UI checks.

## 5. Planned API Test Coverage

All endpoints are relative to /api.

| Method | Endpoint | Planned scenarios | Priority |
| --- | --- | --- | --- |
| POST | /auth/register | Valid registration, duplicate email, invalid input | P0 |
| POST | /auth/login | Valid credentials, invalid credentials | P0 |
| POST | /auth/logout | Successful logout, session invalidation | P1 |
| GET | /users/current | Current user, missing or invalid token | P0 |
| GET | /categories | Category list and response structure | P1 |
| GET | /ingredients | Ingredient list and response structure | P1 |
| GET | /recipes | Recipe list, search, filters, pagination | P0/P1 |
| GET | /recipes/{recipeId} | Existing and non-existing recipe | P0 |
| POST | /recipes | Valid creation, invalid input, unauthorized request | P0 |
| GET | /recipes/own | Own recipes, empty list, user isolation | P1 |
| DELETE | /recipes/{recipeId} | Delete own recipe, prevent unauthorized deletion | P0 |
| POST | /recipes/favorites/{recipeId} | Add recipe to favorites | P1 |
| GET | /recipes/favorites | Favorite recipes, empty list, user isolation | P1 |
| DELETE | /recipes/favorites/{recipeId} | Remove favorite without deleting the original recipe | P1 |

## 6. Planned UI Test Coverage

| Scenario | Priority |
| --- | --- |
| Successful user registration | P0 |
| Registration validation | P1 |
| Successful login | P0 |
| Login with invalid credentials | P0 |
| Browse recipes | P0 |
| Open recipe details | P0 |
| Create a recipe | P0 |
| Delete own recipe | P0 |
| View own recipes | P1 |
| Search recipes | P1 |
| Filter recipes by category | P1 |
| Filter recipes by ingredient | P1 |
| Recipe pagination | P1 |
| Add recipe to favorites | P1 |
| Remove recipe from favorites | P1 |
| Logout | P1 |
| Reset filters | P2 |
| Browser locale configuration | P2 |

## 7. Manual API Exploration

The following behavior was confirmed during manual exploration:

- Successful registration returns status 201.
- Duplicate email registration returns status 409.
- Registration with an empty name returns status 400.
- Successful login returns status 200 and an access token.
- Protected endpoints require authentication.
- Expired access tokens return status 401.
- Current user information can be retrieved using a valid token.
- Recipe creation uses multipart/form-data.
- Successful recipe creation returns status 201.
- Created recipes appear in the user's own recipe list.
- Successful recipe deletion returns status 200.
- Retrieving a deleted recipe returns status 404.
- Recipes can be added to and removed from favorites.
- Removing a favorite does not delete the original recipe.
- Successful logout returns status 204.
- The previous access token cannot be used after logout.

These observations will be used when implementing automated tests.

## 8. Test Data Management

- Use unique test data to avoid conflicts between test runs.
- Create independent test users and recipes where necessary.
- Reuse existing fixtures and database utilities.
- Clean up test-generated data after execution.
- Avoid hardcoded recipe IDs and dynamic recipe counts.
- Use the database only for test data preparation and cleanup.
- Verify application behavior through API responses and UI assertions.
- Refactor existing database-based assertions to API or UI assertions.

## 9. Existing Automation Framework

The existing framework will be extended rather than recreated.

Existing components include:

- Playwright and TypeScript
- Page Object Model
- Fixtures and test helpers
- Type definitions
- Authentication setup and storage state
- MySQL database utilities
- Global setup
- Docker-based test execution
- GitHub Actions CI
- HTML and JSON reports
- Screenshots, traces, and videos on failure
- Jira failure reporting

Relevant existing tests will be preserved and improved.

## 10. Out of Scope

The following areas are excluded from the current automation scope:

- Performance and load testing: require dedicated tools
  and a controlled environment.
- Full security and penetration testing: require a separate
  security testing scope.
- Exhaustive browser and device compatibility testing:
  limited project scope and execution time.
- Pixel-perfect visual regression testing: lower priority
  than functional business scenarios.
- Exhaustive input combinations: representative positive,
  negative, and boundary scenarios will be selected instead.
- Direct database assertions: application behavior must be
  verified through public API responses or the UI.

## 11. Implementation Status

- Repository preparation: completed.
- Environment setup: completed.
- Initial framework analysis: completed.
- Baseline test execution: completed.
- API exploration: completed for the documented observations.
- Test coverage planning: completed.
- New API and UI automated tests: planned.
- Final CI verification: pending.

## 12. Test Suite Cleanup and Refactoring

### Removed educational artifacts

- `tests/locale.spec.ts` — verified browser locale configuration
  rather than Tasteorama functionality.
- `db/queries/recipes-per-user.sql` — unused educational SQL query.
- Removed three locale-specific Playwright projects.

### Refactored existing tests

- Merged `recipe-db-check.spec.ts` into `addRecipe.spec.ts`.
- Replaced direct database assertions with real API assertions.
- Preserved UI verification of successful recipe creation.
- Added verification of recipe fields, ingredients and image URL.
- Improved test reporting using `test.step()`.

### Preserved test infrastructure

- Page Objects.
- Fixtures and authentication setup.
- Test data generators and TypeScript types.
- Database connection and test data cleanup.
- Mocked pagination test.
- Docker configuration.
- GitHub Actions workflow.
- Jira integration.
- HTML and JSON reporting.

Database access is retained for test data preparation and cleanup,
not for product functionality assertions.

### Local validation results

| Metric | Before cleanup | After cleanup |
|---|---:|---:|
| Test files | 7 | 5 |
| Test executions including setup | 10 | 6 |
| Passed | 10 | 6 |
| Failed | 0 | 0 |
| Flaky | 0 | 0 |
| Skipped | 0 | 0 |
| Execution time | 15.2 s | 9.4 s |

All remaining tests passed successfully in the local environment.

GitHub Actions validation is pending.

Step 2: Test suite cleanup and refactoring completed locally.