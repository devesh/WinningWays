import { useEffect, useSyncExternalStore } from 'react';

export const ISSUE_REPO_URL = 'https://github.com/devesh/WinningWays';

export type IssueCategoryId =
  | 'explanation'
  | 'game-bug'
  | 'navigation'
  | 'display'
  | 'crash'
  | 'missing-content'
  | 'suggestion';

export interface IssueCategory {
  id: IssueCategoryId;
  /** File name in .github/ISSUE_TEMPLATE/ */
  template: string;
  label: string;
  description: string;
  titlePrefix: string;
}

/**
 * Every category corresponds to an issue form in .github/ISSUE_TEMPLATE/.
 * Each form has text inputs with ids `page`, `context`, and `environment`
 * that GitHub prefills from the URL query string.
 */
export const ISSUE_CATEGORIES: IssueCategory[] = [
  {
    id: 'explanation',
    template: 'explanation.yml',
    label: 'Unclear or incorrect explanation',
    description:
      'A rule, tutorial step, hint, theorem, or analysis that is confusing, wrong, or has a typo, or a tutorial that rejected a correct answer.',
    titlePrefix: '[Explanation]',
  },
  {
    id: 'game-bug',
    template: 'game-bug.yml',
    label: 'Game rules or gameplay bug',
    description:
      'An illegal move was allowed, a legal move was blocked, the wrong winner was declared, the AI blundered, or a game value is wrong.',
    titlePrefix: '[Gameplay]',
  },
  {
    id: 'navigation',
    template: 'navigation.yml',
    label: 'Navigation bug',
    description:
      'A broken link, a button that does nothing, a page that loads the wrong game or tab, or filters and search that misbehave.',
    titlePrefix: '[Navigation]',
  },
  {
    id: 'display',
    template: 'display.yml',
    label: 'Display or accessibility problem',
    description:
      'Layout glitches, unreadable colors or dark mode, mobile or touch issues, keyboard or screen-reader barriers, or a broken animation.',
    titlePrefix: '[Display]',
  },
  {
    id: 'crash',
    template: 'crash.yml',
    label: 'Crash, freeze, or install/offline problem',
    description:
      'A blank page, error, freeze or slowdown, lost progress, or trouble installing the app or using it offline.',
    titlePrefix: '[Crash]',
  },
  {
    id: 'missing-content',
    template: 'missing-content.yml',
    label: 'Missing game or content from the books',
    description:
      'A game, variant, position, or idea from Winning Ways that the site does not cover yet, or covers incompletely.',
    titlePrefix: '[Missing]',
  },
  {
    id: 'suggestion',
    template: 'suggestion.yml',
    label: 'Suggestion for improvement',
    description: 'An idea that would make the site easier to use, more fun, or better for learning.',
    titlePrefix: '[Suggestion]',
  },
];

// ---------------------------------------------------------------------------
// Page context store: pages register a human-readable description of what the
// user is looking at (e.g. game, tab, tutorial step), and the report dialog
// includes it in the issue.
// ---------------------------------------------------------------------------

let contextValue = '';
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function setReportContext(value: string) {
  if (value === contextValue) return;
  contextValue = value;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useReportContextValue(): string {
  return useSyncExternalStore(
    subscribe,
    () => contextValue,
    () => contextValue
  );
}

/** Registers what the current page shows; cleared when the component unmounts. */
export function useReportContext(value: string) {
  useEffect(() => {
    setReportContext(value);
  }, [value]);
  useEffect(() => () => setReportContext(''), []);
}

// ---------------------------------------------------------------------------
// URL builder
// ---------------------------------------------------------------------------

export interface IssueUrlInput {
  category: IssueCategory;
  pageUrl: string;
  context: string;
  environment: string;
  summary?: string;
}

export function buildIssueUrl({
  category,
  pageUrl,
  context,
  environment,
  summary,
}: IssueUrlInput): string {
  const params = new URLSearchParams();
  params.set('template', category.template);
  const trimmed = summary?.trim();
  params.set('title', `${category.titlePrefix} ${trimmed || context || pageUrl}`.slice(0, 200));
  params.set('page', pageUrl);
  if (context) params.set('context', context);
  params.set('environment', environment);
  return `${ISSUE_REPO_URL}/issues/new?${params.toString()}`;
}

export function describeEnvironment(): string {
  if (typeof window === 'undefined') return '';
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const dark = document.documentElement.classList.contains('dark');
  return [
    `Browser: ${navigator.userAgent}`,
    `Viewport: ${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio}x`,
    `Theme: ${dark ? 'dark' : 'light'}`,
    `Installed app: ${standalone ? 'yes' : 'no'}`,
    `Site version: ${typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'}`,
  ].join('\n');
}
