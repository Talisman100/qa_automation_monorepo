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

function collectFailedSpecs(
  suites: PlaywrightSuite[],
): PlaywrightSpec[] {
  const failed: PlaywrightSpec[] = [];

  for (const suite of suites) {
    failed.push(
      ...(suite.specs ?? []).filter((spec) => !spec.ok),
    );

    if (suite.suites) {
      failed.push(...collectFailedSpecs(suite.suites));
    }
  }

  return failed;
}

async function reportFailuresToJira(): Promise<void> {
  const webhookUrl = requireEnv('JIRA_WEBHOOK_URL');
  const webhookToken = requireEnv('JIRA_SECRET');

  const report: PlaywrightJsonReport = JSON.parse(
    fs.readFileSync('results.json', 'utf-8'),
  );

  const failedSpecs = collectFailedSpecs(report.suites);

  const runUrl =
    process.env.GITHUB_SERVER_URL &&
    process.env.GITHUB_REPOSITORY &&
    process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : 'Локальний запуск';

  if (failedSpecs.length === 0) {
    console.log(
      'Впалих тестів немає, запит до Jira не надсилається',
    );
    return;
  }

  for (const spec of failedSpecs) {
    for (const test of spec.tests) {
      if (test.status !== 'unexpected') {
        continue;
      }

      const result = test.results[test.results.length - 1];

      if (!result) {
        continue;
      }

      const rawMessage =
        result.error?.message ?? 'Причина невідома';

      const attachments =
        result.attachments
          ?.map((item) => `${item.name}: ${item.path ?? item.contentType}`)
          .join('\n') || 'Вкладення відсутні';

      const description = [
        `Тест: ${spec.title}`,
        `Файл: ${spec.file ?? 'Невідомо'}`,
        `Проєкт / браузер: ${test.projectName ?? 'Невідомо'}`,
        `Статус: ${result.status ?? 'Невідомо'}`,
        `Номер спроби: ${(result.retry ?? 0) + 1}`,
        `Retry: ${result.retry ?? 0}`,
        `Посилання на прогін: ${runUrl}`,
        '',
        `Помилка:`,
        stripAnsi(rawMessage),
        '',
        `Вкладення:`,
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
        },
      );

      console.log(
        `Надіслано до Jira: ${spec.title} [${test.projectName}]`,
      );
    }
  }
}

reportFailuresToJira().catch((error) => {
  const message =
    error instanceof Error ? error.message : String(error);

  console.error(
    `Не вдалося надіслати результати до Jira: ${message}`,
  );

  process.exit(1);
});