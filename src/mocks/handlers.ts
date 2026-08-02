import { http, HttpResponse } from 'msw';

// Shared mock contract for the `stats` command's fetch('/data/live.json').
// Consumed by both the Vitest MSW Node server (src/mocks/server.ts) and the
// Playwright network fixture (e2e/fixtures.ts) so the mocked API never drifts
// between the two test environments. Mirrors scripts/fetch-live-data.mjs's
// payload shape.
export interface LiveProject {
  repo: string;
  label: string;
  defaultBranch: string;
  lastCommitDate: string;
  lastCommitMessage: string;
  commitCount: number;
  openIssueCount: number;
}

export interface LiveData {
  generatedAt: string;
  projects: LiveProject[];
}

function isoMinutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

// Rebuilt on every request so `formatAge` renders stable, clock-independent
// labels ('just now') no matter when the test process was started.
export function liveDataResponse(): LiveData {
  return {
    generatedAt: isoMinutesAgo(0),
    projects: [
      {
        repo: 'ronniechong/train-tracker',
        label: 'Train Tracker',
        defaultBranch: 'main',
        lastCommitDate: isoMinutesAgo(0),
        lastCommitMessage: 'Display live train arrivals',
        commitCount: 42,
        openIssueCount: 3,
      },
      {
        repo: 'ronniechong/generative-art',
        label: 'Generative Art',
        defaultBranch: 'master',
        lastCommitDate: isoMinutesAgo(2),
        lastCommitMessage: 'Generate pixel art from weather',
        commitCount: 17,
        openIssueCount: 1,
      },
    ],
  };
}

export const handlers = [
  http.get('/data/live.json', () => HttpResponse.json(liveDataResponse())),
];
