import axios from 'axios';
import fs from 'node:fs';

interface PlaywrightResult {
  status?: string;
  retry?: number;
  error?: { message?: string };
  attachments?: Array<{
    name: string;
    contentType: string;
    path?: string;
  }>;
}

interface PlaywrightSpec {
  title: string;
  ok: boolean;
  file?: string;
  tests: Array<{
    projectName?: string;
    status?: string;
    expectedStatus?: string;
    results: PlaywrightResult[];
  }>;
}

interface PlaywrightSuite {
  title: string;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightJsonReport {
  suites: PlaywrightSuite[];
}

const ANSI_ESCAPE_PATTERN = /\x1B\[[0-9;]*m/g;

const knownDefects = [
  {
    id: 'API-AUTH-009',
    endpoint: 'POST /api/auth/logout',
    preconditions: 'Application is running. No authorization or session cookies.',
    steps: '1. Send POST /api/auth/logout without authorization.\n2. Check the HTTP response status.',
    expected: 401,
    actual: 204,
    impact: 'The endpoint accepts unauthenticated logout requests despite the declared bearer authentication contract.',
  },
  {
    id: 'API-AUTH-010',
    endpoint: 'POST /api/auth/logout',
    preconditions: 'Application is running. Session cookies reference a nonexistent session.',
    steps: '1. Send POST /api/auth/logout with nonexistent session credentials.\n2. Check the HTTP response status.',
    expected: 404,
    actual: 204,
    impact: 'The endpoint reports successful logout for a nonexistent session instead of the documented error.',
  },
  {
    id: 'API-FAV-010',
    endpoint: 'DELETE /api/recipes/favorites/{recipeId}',
    preconditions: 'An authenticated user and an existing recipe.',
    steps: '1. Add the recipe to favorites.\n2. Remove it from favorites.\n3. Repeat the DELETE request.\n4. Check the HTTP response status.',
    expected: 404,
    actual: 204,
    impact: 'The API returns success when removing a missing favorite, contrary to the documented response.',
  },
];

function stripAnsi(text: string): string {
  return text.replace(ANSI_ESCAPE_PATTERN, '');
}

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Змінна середовища ${name} не задана`);
  }

  return value;
}

function collectSpecs(
  suites: PlaywrightSuite[],
): PlaywrightSpec[] {
  const specs: PlaywrightSpec[] = [];

  for (const suite of suites) {
    specs.push(...(suite.specs ?? []));

    if (suite.suites) {
      specs.push(...collectSpecs(suite.suites));
    }
  }

  return specs;
}

async function reportFailuresToJira(): Promise<void> {
  const webhookUrl = requireEnv('JIRA_WEBHOOK_URL');
  const webhookToken = requireEnv('JIRA_SECRET');

  const knownDefectsMode =
    process.argv.includes('--known-defects');

  const report: PlaywrightJsonReport = JSON.parse(
    fs.readFileSync('results.json', 'utf-8'),
  );

  const specs = collectSpecs(report.suites);

  const runUrl =
    process.env.GITHUB_SERVER_URL &&
    process.env.GITHUB_REPOSITORY &&
    process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : 'Local Playwright execution';

  let sent = 0;

  for (const spec of specs) {
    for (const test of spec.tests) {
      const result = test.results[test.results.length - 1];

      if (!result) {
        continue;
      }

      const rawMessage = stripAnsi(
        result.error?.message ?? 'Unknown error',
      );

      const defect = knownDefects.find(
        (item) => spec.title.startsWith(`${item.id}:`),
      );

      if (knownDefectsMode) {
        if (
          !defect ||
          test.projectName !== 'api' ||
          test.expectedStatus !== 'failed' ||
          result.status !== 'failed' ||
          !rawMessage.includes(`Expected: ${defect.expected}`) ||
          !rawMessage.includes(`Received: ${defect.actual}`)
        ) {
          continue;
        }
      } else {
        if (test.status !== 'unexpected') {
          continue;
        }
      }

      const attachments =
        result.attachments
          ?.map(
            (item) =>
              `${item.name}: ${item.path ?? item.contentType}`,
          )
          .join('\n') || 'No attachments';

      const description = [
        `Test: ${spec.title}`,
        `File: ${spec.file ?? 'Unknown'}`,
        `Project: ${test.projectName ?? 'Unknown'}`,
        `Status: ${result.status ?? 'Unknown'}`,
        `Attempt: ${(result.retry ?? 0) + 1}`,
        `Run: ${runUrl}`,
        '',
        ...(knownDefectsMode && defect
          ? [
              'Classification: Reproduced API contract discrepancy',
              'Environment: Local Tasteorama Docker Compose',
              'API: http://localhost:4040',
              `Endpoint: ${defect.endpoint}`,
              '',
              `Preconditions: ${defect.preconditions}`,
              '',
              'Steps to reproduce:',
              defect.steps,
              '',
              `Expected result: HTTP ${defect.expected}`,
              `Actual result: HTTP ${defect.actual}`,
              '',
              `Impact: ${defect.impact}`,
              '',
            ]
          : []),
        'Playwright assertion error:',
        rawMessage,
        '',
        'Attachments:',
        attachments,
      ].join('\n');

      await axios.post(
        webhookUrl,
        {
          summary: `E2E tests failure - ${spec.title} [${test.projectName ?? 'unknown'}]`,
          description,
        },
        {
          headers: {
            'X-Automation-Webhook-Token': webhookToken,
          },
          timeout: 30000,
        },
      );

      sent++;

      console.log(
        `Webhook accepted: ${spec.title} [${test.projectName}]`,
      );
    }
  }

  console.log(`Total webhook requests sent: ${sent}`);

  if (knownDefectsMode && sent !== knownDefects.length) {
    throw new Error(
      `Expected ${knownDefects.length} confirmed defects, sent ${sent}. Check results.json and Jira audit log.`,
    );
  }
}

reportFailuresToJira().catch((error) => {
  if (axios.isAxiosError(error)) {
    console.error(
      `Jira webhook error: ${error.response?.status ?? error.code ?? 'Unknown'}`,
    );
  } else {
    console.error(
      error instanceof Error ? error.message : String(error),
    );
  }

  process.exitCode = 1;
});