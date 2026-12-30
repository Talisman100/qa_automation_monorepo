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

API tests provide broader functional coverage.
UI tests focus on essential end-to-end scenarios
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

## 6. UI Test Coverage

| ID | Scenario | Priority | Status |
|---|---|---|---|
| UI-001 | Successful user registration | P0 | Implemented |
| UI-002 | Registration validation | P1 | Implemented |
| UI-003 | Successful login | P0 | Implemented |
| UI-004 | Login with invalid password | P0 | Implemented |
| UI-005 | Authenticated state using storageState | P0 | Implemented |
| UI-006 | Logout | P1 | Implemented |
| UI-007 | Browse recipes | P0 | Implemented |
| UI-008 | Search recipes by title | P1 | Implemented |
| UI-009 | Filter by category | P1 | Implemented |
| UI-010 | Filter by ingredient | P1 | Implemented |
| UI-011 | Reset filters | P2 | Implemented |
| UI-012 | Search with no results | P1 | Implemented |
| UI-013 | Recipe pagination (mocked API) | P1 | Implemented |
| UI-014 | Open recipe details | P0 | Implemented |
| UI-015 | Create a recipe | P0 | Implemented |
| UI-016 | Reject empty recipe form | P1 | Implemented |
| UI-017 | View only own recipes | P1 | Implemented |
| UI-018 | Delete own recipe | P0 | Excluded: no UI control |
| UI-019 | Save recipe to favorites | P1 | Implemented |
| UI-020 | View saved recipes | P1 | Implemented |
| UI-021 | Remove recipe from favorites | P1 | Implemented |

20 of 21 planned scenarios are implemented. UI-018 is covered at the API level instead.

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

- UI-018: deleting an own recipe through the UI is excluded because
  the inspected frontend does not expose a deletion control.
  API-REC-017–021 cover deletion and authorization behavior.
- Browser locale configuration is excluded as an educational check
  unrelated to Tasteorama functionality.

## 11. Implementation Status

- Repository preparation: completed.
- Environment setup: completed.
- Initial framework analysis: completed.
- Baseline test execution: completed.
- API exploration: completed for the documented observations.
- Test coverage planning: completed.
- API automation: completed locally (46 tests).
- UI automation: completed locally (20 tests; one justified exclusion).
- Repeated parallel regression (Step 4): completed locally (199 reported passed, including expected failures).
- Database audit and local validation (Step 5): completed.
- Jira defect reporting and test skipping (Step 6): completed locally.
- Current full regression: 64 passed, 3 skipped, 0 failed.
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

## 13. API Test Coverage

API tests are implemented within the existing Playwright
automation framework using the Swagger documentation of
the running Tasteorama application as the contract source.

### 13.1. API Coverage Matrix

| Method | Endpoint | Positive tests | Negative tests | Coverage notes |
|---|---|---|---|---|
| POST | /api/auth/register | AUTH-001 | AUTH-002, AUTH-003 | Registration, duplicate email, validation |
| POST | /api/auth/login | AUTH-004 | AUTH-005–007 | Valid login, invalid credentials, missing password, unknown user |
| POST | /api/auth/logout | AUTH-008 | AUTH-009, AUTH-010 | Two known contract discrepancies |
| GET | /api/users/current | USERS-001 | USERS-002, USERS-003 | Missing and invalid token |
| GET | /api/categories | CAT-001 | Not automated | No reproducible contract-based negative scenario |
| GET | /api/ingredients | ING-001 | Not automated | No reproducible contract-based negative scenario |
| POST | /api/recipes | REC-001 | REC-002–005 | Multipart creation, validation and authorization |
| GET | /api/recipes | REC-006–008 | REC-009* | Pagination, ingredient filter, invalid parameter fallback |
| GET | /api/recipes/own | REC-010–012 | REC-013 | Ownership, empty list, pagination and authorization |
| GET | /api/recipes/{recipeId} | REC-014 | REC-015, REC-016 | Missing and invalid recipe ID |
| DELETE | /api/recipes/{recipeId} | REC-017 | REC-018–021 | Authorization, ownership, missing and invalid ID |
| POST | /api/recipes/favorites/{recipeId} | FAV-001 | FAV-002, FAV-003 | Duplicate favorite and authorization |
| GET | /api/recipes/favorites | FAV-004–006 | FAV-007 | Empty list, pagination and authorization |
| DELETE | /api/recipes/favorites/{recipeId} | FAV-008 | FAV-009, FAV-010 | Authorization and known 404 discrepancy |

Test IDs in the source files use the API- prefix.

* REC-009 verifies the actual fallback behavior for invalid
pagination parameters. It is not a contract-based rejection
test because the backend returns HTTP 200.

### 13.2. Coverage Summary

| API group | Operations | Automated tests |
|---|---:|---:|
| Auth | 3 | 10 |
| Users | 1 | 3 |
| Categories | 1 | 1 |
| Ingredients | 1 | 1 |
| Recipes | 5 | 21 |
| Favorites | 3 | 10 |
| Total | 14 | 46 |

- Swagger operation coverage: 14/14 (100%).
- Positive scenario coverage: 14/14 (100%).
- Negative rejection scenarios implemented: 11/14 (78.6%).
- API tests: 46.
- Regular successful API tests: 43.
- Known contract discrepancy tests: 3 (currently skipped with Jira links; see section 16).

Operation coverage does not imply full contract compliance.

### 13.3. Test Architecture

API tests are organized into six specification files:

- tests/api/auth.api.spec.ts
- tests/api/users.api.spec.ts
- tests/api/categories.api.spec.ts
- tests/api/ingredients.api.spec.ts
- tests/api/recipes.api.spec.ts
- tests/api/favorites.api.spec.ts

The existing Playwright framework is extended with:

- A dedicated API project.
- API_BASE_URL configuration.
- Shared TypeScript response types.
- Reusable API authentication helpers.
- Reusable recipe creation and deletion helpers.
- Isolated API user fixtures.
- Automatic test data cleanup.

API_BASE_URL represents the backend origin without the
/api suffix. API endpoint paths include /api explicitly.

The API project does not depend on the UI authentication
setup project.

### 13.4. Authentication and Test Data Isolation

Each authenticated API test uses a separately generated
test account with a unique email address.

API tests never log in using the account reserved for UI
storageState.

This prevents session invalidation caused by repeated
login requests using the same account.

Tests requiring multiple users use independent API request
contexts and separate access tokens.

Test recipes are created dynamically. Existing shared
recipe IDs are not hardcoded.

Public catalog tests rely on the application's seeded
categories, ingredients and recipes.

Database access is restricted to test data setup and
cleanup. Functional assertions are performed through
API responses or the UI.

Generated API users are removed after each test using
restricted email-based cleanup. Related database records
are removed through foreign key cascade rules.

Uploaded image files may remain on the backend filesystem
after recipe or user deletion.

### 13.5. Known Contract Discrepancies

| ID | Operation | Expected or documented behavior | Actual behavior |
|---|---|---|---|
| CD-001 | POST auth/logout | Bearer authentication required | Unauthenticated request returns 204 |
| CD-002 | POST auth/logout | Missing session returns 404 | Returns 204 |
| CD-003 | DELETE favorites/{recipeId} | Missing favorite returns 404 | Returns 204 |
| CD-004 | GET ingredients | Ingredient ID documented as integer | ID is a string |
| CD-005 | Recipe responses | Owner field documented as owner | Returns owner_id as a number |
| CD-006 | User and recipe responses | CamelCase timestamp fields in schemas | Snake_case timestamp fields |
| CD-007 | GET recipes/own | Pagination fields at response root | Pagination nested inside data |
| CD-008 | GET recipes | Documented response schema does not describe the actual paginated envelope | Returns nested paginated data |
| CD-009 | POST recipes | Multipart response documented | JSON response returned |
| CD-010 | GET/DELETE recipes/{recipeId} | Invalid ID response not documented | Returns 400 |
| CD-011 | POST favorites/{recipeId} | 401 response not explicitly documented | Returns 401 without authorization |
| CD-012 | POST auth/login | Access token described as JWT | Backend generates an opaque token |

Known contract discrepancy tests (previously expected failures, now skipped):

- API-AUTH-009 — [QAUTO-11](https://tanja19121983.atlassian.net/browse/QAUTO-11)
- API-AUTH-010 — [QAUTO-9](https://tanja19121983.atlassian.net/browse/QAUTO-9)
- API-FAV-010 — [QAUTO-10](https://tanja19121983.atlassian.net/browse/QAUTO-10)

These tests preserve the expected contract behavior
instead of changing assertions to accept known discrepancies.

For API-AUTH-009, HTTP 401 is inferred from the declared
bearer authentication requirement rather than an explicitly
documented logout response.

Before Step 6, the expected-failure annotation for API-FAV-010 applied
only when the known HTTP 204 response was received. The test now uses
Playwright test.skip with its original assertion preserved (section 16).

Other response structure discrepancies are documented
while functional tests validate the actual API response.

The backend and Swagger files were not modified to make
automation tests pass.

### 13.6. Negative Coverage Limitations

GET /api/categories and GET /api/ingredients:

- Public endpoints without required request parameters.
- No reproducible contract-based client rejection scenario
  was identified.
- Empty database results are returned as HTTP 200.
- Documented 404 and 500 responses were not automated.
- Shared reference data is not deleted to force errors.

GET /api/recipes:

- Invalid non-numeric pagination parameters are replaced
  with default values.
- No documented and reproducible client rejection scenario
  was identified.
- REC-009 covers the actual fallback behavior.
- Server failures are not intentionally induced.

Additional limitations:

- Pagination boundary enforcement is incomplete in the
  backend implementation.
- Pagination ordering may be unstable when multiple
  recipes have identical creation timestamps.
- Empty favorites are returned as HTTP 200 rather than
  an error response.
- Full schema conformance is not claimed.

All 14 Swagger operations are included in automation.
The three negative coverage limitations are explicitly
documented rather than hidden or represented as complete
contract coverage.

### 13.7. Running API Tests

From the qa-automation directory:

    npx playwright test --project=api

Run API tests with four parallel workers:

    npx playwright test --project=api --workers=4

Repeat API tests three times:

    npx playwright test --project=api --workers=4 --repeat-each=3

Run the complete API and UI suite:

    npx playwright test --workers=4

TypeScript validation:

    npx tsc --noEmit

On Windows PowerShell, npx.cmd can be used instead of npx.

### 13.8. Local Validation Results

| Validation | Result |
|---|---|
| API tests implemented | 46 |
| Swagger operations covered | 14/14 |
| Repeated parallel API execution | 138 passed |
| Initial combined API and UI execution | 51 passed, 1 failed |
| Combined execution after URL correction | 52 passed |
| Unexpected failures in final combined run | 0 |

The initial combined execution identified an incorrect API
URL in addRecipe.spec.ts after introducing the dedicated
API project.

The API_BASE_URL convention was corrected and the existing
shared RecipeResponseBody type was reused.

The final combined execution completed successfully.

Playwright includes expected failures in its successful
execution count. Therefore, 52 passed does not mean that
all 52 checks fully conform to the Swagger contract.

### 13.9. CI Integration

The existing GitHub Actions workflow is preserved and
extended with API_BASE_URL configuration.

API and UI tests use the same Playwright execution
workflow, HTML report, JSON report and Jira integration.

Local execution has been validated.

GitHub Actions execution remains pending until the final branch is
pushed and a pull request is created. Local Jira webhook delivery
was subsequently verified in Step 6 (section 16).

## 14. UI Test Implementation

### 14.1. Coverage and architecture

The Chromium project contains 20 TypeScript UI tests covering the
implemented scenarios in section 6. The authentication setup is
a separate project dependency, not an additional product scenario.

Page Objects: LoginPage, RegisterPage, HomePage, RecipeDetailsPage,
AddRecipePage and ProfilePage. HeaderComponent encapsulates shared
navigation and logout interactions. Existing fixtures, helpers and
shared API response types are reused.

UI tests verify visible user outcomes, including authentication,
catalog results, recipe details, creation, form validation, own
recipes and favorites. Pagination uses a controlled mocked API
response; real API pagination is covered separately.

### 14.2. Locator strategy

Playwright role, label, placeholder and text locators are preferred.
Existing stable test IDs are used where appropriate. CSS exceptions:

- #photoInput: file upload input with a specific ID.
- label: scopes validation errors to the corresponding form field.
- Logout button SVG reference: the button has no accessible name.
- .custom-select__control: visible React Select control, because its
  non-searchable input is not the appropriate click target.

first() is used to establish that at least one recipe card is visible,
not to identify a specific recipe. No XPath or fixed waitForTimeout
calls were found in the locator audit.

### 14.3. Independence and test data

Tests that perform login use separate generated accounts rather than
the account reserved for shared storageState. Tests prepare their own
required recipes and favorites using API helpers where appropriate.
Generated accounts are cleaned up using restricted database cleanup.
Database access is not used for functional assertions.

The backend invalidates previous sessions on a new login. Favorites
checks requiring an API token after UI login obtain a fresh token
after the UI assertions, rather than reuse an invalidated token.

Ingredient filtering uses substring matching in the backend
(SQL LIKE with surrounding wildcards). For example, Egg may match
Eggs, Egg Yolks or Egg White. UI checks reflect this actual behavior
and verify that the displayed catalog matches the filtered response.

### 14.4. Local validation

From the qa-automation directory:

    npx playwright test --project=chromium
    npx tsc --noEmit
    npx playwright test --repeat-each=3 --workers=4

| Metric | Result |
|---|---:|
| API tests | 46 |
| UI tests | 20 |
| Authentication setup | 1 |
| Single full run | 67 passed |
| Repeated API executions | 138 |
| Repeated UI executions | 60 |
| Setup executions in repeated run | 1 |
| Repeated full run | 199 passed |
| Unexpected failures in repeated run | 0 |
| Repeated run duration | 2.2 minutes |

The repeated run used four workers. The three known API expected
failures listed in section 13.5 are included in Playwright's successful
execution count. Thus, the repeated result includes nine expected
failure executions and does not imply full contract compliance.

Step 4: UI implementation and repeated regression completed locally.
At the end of Step 4, GitHub Actions and Jira verification were pending.
See section 16 for subsequent local Jira verification.

## 15. Database Audit and Final Local Validation (Step 5)

### 15.1. Database connection and cleanup

The existing MySQL connection helper, global setup and test fixtures were reviewed and reused.

- MySQL is used only for test data preparation, cleanup and cleanup verification.
- Functional assertions are performed through API and UI tests.
- Database connections are closed in finally blocks.
- API and UI tests use isolated generated test users.
- Cleanup is restricted to known test data patterns.
- The configured authentication setup account is protected from user cleanup.
- No changes to the application database schema were required.

### 15.2. Environment variables and secrets

- Local .env files are excluded from Git.
- Playwright authentication storage is excluded from Git.
- Environment templates were reviewed.
- Test credentials and Jira secrets are supplied through environment variables.
- GitHub Actions uses GitHub Secrets for sensitive configuration.
- No new secrets were added during Step 5.

The existing demonstration MySQL password is intended for local development only. A complete historical Git secret scan was outside the scope of this audit.

### 15.3. Local validation results

Validation commands executed from the qa-automation directory:

    npx tsc --noEmit
    npx playwright test --project=api --workers=4
    npx playwright test --project=chromium --workers=4
    npx playwright test --workers=4

| Metric | Result |
|---|---:|
| API tests | 46 |
| UI tests | 20 |
| Authentication setup | 1 |
| Total executions | 67 |
| Successful executions excluding expected failures | 64 |
| Expected failures | 3 |
| Unexpected failures | 0 |
| Final Playwright summary | 67 passed |
| Final regression duration | 45.6 seconds |
| Remaining generated test users | 0 |
| Remaining generated test recipes | 0 |

The final regression was executed with four workers.

Playwright includes expected failures in its successful execution count. Therefore, 67 passed does not imply full API contract compliance.

The database cleanup audit confirmed zero remaining users and recipes matching the known generated test data patterns. The database connection was closed successfully.

### 15.4. Known API discrepancies prepared for Jira

At Step 5, the following identifiers were internal references. They were subsequently linked to Jira issues in Step 6 (section 16). Priorities are proposed and subject to review.

#### BUG-001: Logout returns 204 without authorization

- Test: API-AUTH-009
- Endpoint: POST /api/auth/logout
- Proposed priority: P2
- Classification: Authorization contract discrepancy

Steps to reproduce:

1. Send a logout request without authorization or session cookies.
2. Check the HTTP response status.

Expected result: HTTP 401 based on the bearer authentication requirement.

Actual result: HTTP 204 No Content.

Swagger declares bearer authentication but does not explicitly document a 401 response for this operation. The logout route does not use authentication middleware.

The intended authentication requirements should be confirmed before changing application behavior.

#### BUG-002: Logout returns 204 for a nonexistent session

- Test: API-AUTH-010
- Endpoint: POST /api/auth/logout
- Proposed priority: P2
- Classification: API contract discrepancy

Steps to reproduce:

1. Register and authenticate a test user.
2. Invalidate the original session.
3. Send a logout request using the obsolete session cookies.
4. Check the HTTP response status.

Expected result: HTTP 404 according to the documented error response.

Actual result: HTTP 204 No Content.

The logout service executes a DELETE operation without checking whether a matching session was deleted.

#### BUG-003: Repeated favorite deletion returns 204 instead of 404

- Test: API-FAV-010
- Endpoint: DELETE /api/recipes/favorites/{recipeId}
- Proposed priority: P3
- Classification: API contract clarification

Steps to reproduce:

1. Authenticate a test user.
2. Add a recipe to favorites.
3. Remove the recipe from favorites.
4. Repeat the same deletion request.
5. Check the HTTP response status.

Expected result in the current test: HTTP 404.

Actual result: HTTP 204 No Content.

The backend deletes the favorite relationship without checking the number of affected rows.

Swagger documents both 204 and 404 responses but does not explicitly define the behavior of repeated deletion. The API may intentionally support idempotent deletion. Product requirements must be clarified before confirming this as an application defect.

### 15.5. Expected failure handling (historical Step 5 state)

The three known API discrepancies remain covered by automated tests.

The expected failure conditions are restricted to the known HTTP 204 response. The original HTTP status assertions remain unchanged.

Unexpected response statuses are not automatically accepted as expected failures.

The discrepancies were reproduced locally and confirmed through Playwright JSON report assertion errors.

No functional assertions were weakened to obtain a successful regression result.

### 15.6. CI and Jira integration audit

The existing GitHub Actions workflow and Jira reporting script were reviewed.

The current implementation supports:

- Docker-based application and test execution.
- HTML and JSON report artifacts.
- Docker diagnostics.
- Environment-based secret configuration.
- Jira webhook reporting for unexpected test failures.
- Docker cleanup after execution.

Known expected failures are not automatically submitted to Jira because the workflow triggers Jira reporting only after a failed test run, and the reporting script filters unexpected failures.

The existing CI and Jira implementation was preserved during Step 5 to avoid introducing duplicate issue creation or unverified integration changes.

At the end of Step 5, GitHub Actions execution, Jira webhook delivery and duplicate prevention verification were pending. Step 6 subsequently verified local webhook delivery; CI execution and duplicate prevention verification remain pending.

### 15.7. Step 5 conclusion

Database integration, cleanup auditing, targeted testing and full local regression have been completed.

The final local regression contains zero unexpected failures and three documented expected failures.

No generated test users or recipes matching the audited patterns remained after execution.

The application source code was not modified.

The known API discrepancies are documented for Jira processing and requirement clarification.

Step 5 local validation completed successfully.

## 16. Jira Defect Reporting and Test Skipping (Step 6)

### 16.1. Jira automation

The existing enabled Jira automation, Playwright - Automatic Bug Report,
was reused in the QA Automation – Tasteorama (QAUTO) project.
The flow receives an incoming webhook, searches for an existing open Bug,
and creates a Bug or adds a comment to a matching issue.

The existing scripts/send-to-jira.ts script was extended with a
--known-defects mode for reporting the reproduced contract discrepancies.
Local execution loads the existing environment variables using dotenv:

    npx tsx -r dotenv/config scripts/send-to-jira.ts --known-defects

On Windows PowerShell, use npx.cmd instead of npx.
This command was executed against the failure evidence before skipping
the affected tests. Three webhook requests were accepted and three
new Bugs were verified in the Jira backlog. Do not rerun this reporting
command against the final skipped-test report to recreate the same issues.

JIRA_WEBHOOK_URL and JIRA_SECRET are supplied through environment
variables, not embedded in source code. The webhook token is passed
through the X-Automation-Webhook-Token header.

### 16.2. Registered discrepancies

| Test | Internal reference | Jira Bug | Expected HTTP status | Actual HTTP status |
|---|---|---|---:|---:|
| API-AUTH-009 | BUG-001 / CD-001 | [QAUTO-11](https://tanja19121983.atlassian.net/browse/QAUTO-11) | 401 | 204 |
| API-AUTH-010 | BUG-002 / CD-002 | [QAUTO-9](https://tanja19121983.atlassian.net/browse/QAUTO-9) | 404 | 204 |
| API-FAV-010 | BUG-003 / CD-003 | [QAUTO-10](https://tanja19121983.atlassian.net/browse/QAUTO-10) | 404 | 204 |

Each Bug description was reviewed in Jira and contains the test ID,
source file, project, execution status, environment, endpoint,
preconditions, reproduction steps, expected and actual results,
impact and Playwright assertion error. Local attachment paths are
references, not uploaded Jira attachments.

These are reproduced API contract discrepancies. As documented in
section 15.4, the intended logout authorization requirements and
idempotent favorite deletion behavior still require product clarification.
The 401 expectation is inferred from bearer authentication; repeated
favorite deletion may intentionally return 204. Jira registration does
not establish that these discrepancies are security vulnerabilities.

### 16.3. Test skipping and traceability

The three affected tests are retained in the source code and marked
with the native Playwright test.skip mechanism. Comments link each
skipped test to its corresponding Jira Bug.

- tests/api/auth.api.spec.ts: API-AUTH-009 and API-AUTH-010.
- tests/api/favorites.api.spec.ts: API-FAV-010.

The previous test.fail annotations were removed from these tests.
Their original expected HTTP status assertions and scenario logic
remain intact. No other tests were skipped for these discrepancies.

After the product behavior is fixed or the intended contract is
formally clarified, review the Jira issue, remove the skip annotation,
run the affected test, and execute the full regression suite. Update
assertions only when supported by an agreed contract change.

### 16.4. Local validation after skipping

    npx tsc --noEmit
    npx playwright test tests/api/auth.api.spec.ts --project=api --workers=4
    npx playwright test tests/api/favorites.api.spec.ts --project=api --workers=4
    npx playwright test --workers=4

| Validation | Passed | Skipped | Failed | Duration |
|---|---:|---:|---:|---|
| Auth API | 8 | 2 | 0 | 1.9 s |
| Favorites API | 9 | 1 | 0 | 2.7 s |
| Full regression | 64 | 3 | 0 | 49.1 s |

TypeScript validation completed without reported errors.

| Project | Passed | Skipped |
|---|---:|---:|
| API | 43 | 3 |
| Chromium UI | 20 | 0 |
| Authentication setup | 1 | 0 |
| Total | 64 | 3 |

All 64 active executions passed. The three skipped tests are not
counted as successful contract checks. The suite retains 46 API tests,
20 UI tests and one authentication setup execution.

### 16.5. Step 6 conclusion

Three Jira Bugs were created through the existing automation and
verified in the Jira interface. The associated tests remain in the
suite with Jira traceability and native Playwright skipping.
All remaining tests passed locally. No artificial defects were needed.

GitHub Actions execution and verification of duplicate handling in a
subsequent webhook run remain pending. Product clarification of the
reported contract discrepancies also remains open.
