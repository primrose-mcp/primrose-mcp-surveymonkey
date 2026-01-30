/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Collector,
  Contact,
  ContactList,
  PaginatedResponse,
  ResponseFormat,
  Survey,
  SurveyResponse,
  Webhook,
} from '../types/entities.js';
import { SurveyMonkeyApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof SurveyMonkeyApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatGenericTable(data);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    lines.push(`**More available:** Yes (page: ${data.page || 1})`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'surveys':
      lines.push(formatSurveysTable(data.items as Survey[]));
      break;
    case 'responses':
      lines.push(formatResponsesTable(data.items as SurveyResponse[]));
      break;
    case 'collectors':
      lines.push(formatCollectorsTable(data.items as Collector[]));
      break;
    case 'contacts':
      lines.push(formatContactsTable(data.items as Contact[]));
      break;
    case 'contact_lists':
      lines.push(formatContactListsTable(data.items as ContactList[]));
      break;
    case 'webhooks':
      lines.push(formatWebhooksTable(data.items as Webhook[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format surveys as Markdown table
 */
function formatSurveysTable(surveys: Survey[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Created | Responses |');
  lines.push('|---|---|---|---|');

  for (const survey of surveys) {
    lines.push(
      `| ${survey.id} | ${survey.title} | ${survey.dateCreated || '-'} | ${survey.responseCount || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format responses as Markdown table
 */
function formatResponsesTable(responses: SurveyResponse[]): string {
  const lines: string[] = [];
  lines.push('| ID | Status | Created | Time (s) |');
  lines.push('|---|---|---|---|');

  for (const response of responses) {
    lines.push(
      `| ${response.id} | ${response.responseStatus || '-'} | ${response.dateCreated || '-'} | ${response.totalTime || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format collectors as Markdown table
 */
function formatCollectorsTable(collectors: Collector[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Type | Status |');
  lines.push('|---|---|---|---|');

  for (const collector of collectors) {
    lines.push(
      `| ${collector.id} | ${collector.name || '-'} | ${collector.type} | ${collector.status} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format contacts as Markdown table
 */
function formatContactsTable(contacts: Contact[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email |');
  lines.push('|---|---|---|');

  for (const contact of contacts) {
    const name = `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || '-';
    lines.push(
      `| ${contact.id} | ${name} | ${contact.email || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format contact lists as Markdown table
 */
function formatContactListsTable(lists: ContactList[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name |');
  lines.push('|---|---|');

  for (const list of lists) {
    lines.push(`| ${list.id} | ${list.name} |`);
  }

  return lines.join('\n');
}

/**
 * Format webhooks as Markdown table
 */
function formatWebhooksTable(webhooks: Webhook[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Event | Object Type |');
  lines.push('|---|---|---|---|');

  for (const webhook of webhooks) {
    lines.push(
      `| ${webhook.id} | ${webhook.name} | ${webhook.eventType} | ${webhook.objectType} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
