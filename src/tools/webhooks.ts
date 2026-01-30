/**
 * Webhook Tools
 *
 * MCP tools for webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const webhookEventEnum = z.enum([
  'response_completed',
  'response_updated',
  'response_disqualified',
  'response_created',
  'response_deleted',
  'response_overquota',
  'collector_created',
  'collector_updated',
  'collector_deleted',
  'survey_created',
  'survey_updated',
  'survey_deleted',
]);

export function registerWebhookTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Webhooks
  server.tool(
    'surveymonkey_list_webhooks',
    `List all webhooks for the account.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async (params) => {
      try {
        const result = await client.listWebhooks(params);
        return formatResponse(result, 'json', 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Webhook
  server.tool(
    'surveymonkey_get_webhook',
    `Get details for a specific webhook.`,
    {
      webhookId: z.string().describe('Webhook ID'),
    },
    async ({ webhookId }) => {
      try {
        const result = await client.getWebhook(webhookId);
        return formatResponse(result, 'json', 'webhook');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Webhook
  server.tool(
    'surveymonkey_create_webhook',
    `Create a new webhook.

Webhooks allow you to receive notifications when events occur.

Event types:
- response_completed: A response is completed
- response_updated: A response is updated
- response_disqualified: A response is disqualified
- response_created: A response is created
- response_deleted: A response is deleted
- response_overquota: A response is over quota
- collector_created: A collector is created
- collector_updated: A collector is updated
- collector_deleted: A collector is deleted
- survey_created: A survey is created
- survey_updated: A survey is updated
- survey_deleted: A survey is deleted`,
    {
      name: z.string().describe('Webhook name'),
      eventType: webhookEventEnum.describe('Event type to listen for'),
      objectType: z.enum(['survey', 'collector']).describe('Object type (survey or collector)'),
      objectIds: z.array(z.string()).describe('IDs of objects to monitor'),
      subscriptionUrl: z.string().url().describe('URL to receive webhook payloads'),
    },
    async ({ name, eventType, objectType, objectIds, subscriptionUrl }) => {
      try {
        const result = await client.createWebhook({
          name,
          eventType,
          objectType,
          objectIds,
          subscriptionUrl,
        });
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Webhook created', webhook: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Webhook
  server.tool(
    'surveymonkey_update_webhook',
    `Update an existing webhook.`,
    {
      webhookId: z.string().describe('Webhook ID'),
      name: z.string().optional().describe('New name'),
      eventType: webhookEventEnum.optional().describe('New event type'),
      objectIds: z.array(z.string()).optional().describe('New object IDs to monitor'),
      subscriptionUrl: z.string().url().optional().describe('New subscription URL'),
    },
    async ({ webhookId, ...input }) => {
      try {
        const result = await client.updateWebhook(webhookId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Webhook updated', webhook: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Webhook
  server.tool(
    'surveymonkey_delete_webhook',
    `Delete a webhook.`,
    {
      webhookId: z.string().describe('Webhook ID'),
    },
    async ({ webhookId }) => {
      try {
        await client.deleteWebhook(webhookId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Webhook ${webhookId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
