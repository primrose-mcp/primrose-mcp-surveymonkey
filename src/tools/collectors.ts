/**
 * Collector Tools
 *
 * MCP tools for survey collector management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const collectorTypeEnum = z.enum(['weblink', 'email', 'sms', 'popup']);
const collectorStatusEnum = z.enum(['open', 'closed', 'new']);
const anonymousTypeEnum = z.enum(['not_anonymous', 'partially_anonymous', 'fully_anonymous']);

export function registerCollectorTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Collectors
  server.tool(
    'surveymonkey_list_collectors',
    `List collectors for a survey.

Collectors are used to distribute surveys (weblink, email, SMS, popup).`,
    {
      surveyId: z.string().describe('Survey ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
      name: z.string().optional().describe('Filter by name'),
      type: z.string().optional().describe('Filter by type'),
    },
    async ({ surveyId, ...params }) => {
      try {
        const result = await client.listCollectors(surveyId, params);
        return formatResponse(result, 'json', 'collectors');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Collector
  server.tool(
    'surveymonkey_get_collector',
    `Get details for a specific collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
    },
    async ({ collectorId }) => {
      try {
        const result = await client.getCollector(collectorId);
        return formatResponse(result, 'json', 'collector');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Collector
  server.tool(
    'surveymonkey_create_collector',
    `Create a new collector for a survey.

Collector types:
- weblink: A shareable web link
- email: Email invitation collector
- sms: SMS collector
- popup: Website popup collector`,
    {
      surveyId: z.string().describe('Survey ID'),
      type: collectorTypeEnum.describe('Collector type'),
      name: z.string().optional().describe('Collector name'),
      thankYouMessage: z.string().optional().describe('Thank you message after completion'),
      redirectUrl: z.string().optional().describe('Redirect URL after completion'),
      allowMultipleResponses: z.boolean().optional().describe('Allow multiple responses'),
      anonymousType: anonymousTypeEnum.optional().describe('Anonymity level'),
      passwordEnabled: z.boolean().optional().describe('Require password'),
      password: z.string().optional().describe('Password if enabled'),
      responseLimit: z.number().int().optional().describe('Maximum responses allowed'),
      closedPageMessage: z.string().optional().describe('Message when collector is closed'),
    },
    async ({ surveyId, ...input }) => {
      try {
        const result = await client.createCollector(surveyId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Collector created', collector: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Collector
  server.tool(
    'surveymonkey_update_collector',
    `Update an existing collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
      name: z.string().optional().describe('New name'),
      status: collectorStatusEnum.optional().describe('New status (open/closed)'),
      thankYouMessage: z.string().optional().describe('Thank you message'),
      redirectUrl: z.string().optional().describe('Redirect URL'),
      allowMultipleResponses: z.boolean().optional().describe('Allow multiple responses'),
      anonymousType: anonymousTypeEnum.optional().describe('Anonymity level'),
      passwordEnabled: z.boolean().optional().describe('Require password'),
      password: z.string().optional().describe('Password'),
      responseLimit: z.number().int().optional().describe('Maximum responses'),
      closedPageMessage: z.string().optional().describe('Closed message'),
    },
    async ({ collectorId, ...input }) => {
      try {
        const result = await client.updateCollector(collectorId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Collector updated', collector: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Collector
  server.tool(
    'surveymonkey_delete_collector',
    `Delete a collector.

WARNING: This also deletes all responses collected by this collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
    },
    async ({ collectorId }) => {
      try {
        await client.deleteCollector(collectorId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Collector ${collectorId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Collector Messages
  server.tool(
    'surveymonkey_list_collector_messages',
    `List email messages for an email collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ collectorId, ...params }) => {
      try {
        const result = await client.listCollectorMessages(collectorId, params);
        return formatResponse(result, 'json', 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Collector Message
  server.tool(
    'surveymonkey_get_collector_message',
    `Get details for a specific message.`,
    {
      collectorId: z.string().describe('Collector ID'),
      messageId: z.string().describe('Message ID'),
    },
    async ({ collectorId, messageId }) => {
      try {
        const result = await client.getCollectorMessage(collectorId, messageId);
        return formatResponse(result, 'json', 'message');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Collector Message
  server.tool(
    'surveymonkey_create_collector_message',
    `Create an email message for a collector.

Message types: invite, reminder, thank_you`,
    {
      collectorId: z.string().describe('Collector ID'),
      type: z.enum(['invite', 'reminder', 'thank_you']).describe('Message type'),
      subject: z.string().optional().describe('Email subject'),
      body: z.string().optional().describe('HTML email body'),
      bodyText: z.string().optional().describe('Plain text email body'),
      isScheduled: z.boolean().optional().describe('Is message scheduled'),
      scheduledDate: z.string().optional().describe('Scheduled send date (ISO 8601)'),
    },
    async ({ collectorId, ...input }) => {
      try {
        const result = await client.createCollectorMessage(collectorId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Message created', collectorMessage: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Send Collector Message
  server.tool(
    'surveymonkey_send_collector_message',
    `Send an email message to recipients.`,
    {
      collectorId: z.string().describe('Collector ID'),
      messageId: z.string().describe('Message ID'),
    },
    async ({ collectorId, messageId }) => {
      try {
        const result = await client.sendCollectorMessage(collectorId, messageId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Message sent', collectorMessage: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Message Recipients
  server.tool(
    'surveymonkey_list_message_recipients',
    `List recipients for an email message.`,
    {
      collectorId: z.string().describe('Collector ID'),
      messageId: z.string().describe('Message ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ collectorId, messageId, ...params }) => {
      try {
        const result = await client.listMessageRecipients(collectorId, messageId, params);
        return formatResponse(result, 'json', 'recipients');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Message Recipient
  server.tool(
    'surveymonkey_add_message_recipient',
    `Add a recipient to an email message.`,
    {
      collectorId: z.string().describe('Collector ID'),
      messageId: z.string().describe('Message ID'),
      email: z.string().email().describe('Recipient email'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
    },
    async ({ collectorId, messageId, ...input }) => {
      try {
        const result = await client.addMessageRecipient(collectorId, messageId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Recipient added', recipient: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Bulk Message Recipients
  server.tool(
    'surveymonkey_add_bulk_message_recipients',
    `Add multiple recipients to an email message.`,
    {
      collectorId: z.string().describe('Collector ID'),
      messageId: z.string().describe('Message ID'),
      contacts: z.array(z.object({
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
      })).describe('Array of recipients'),
    },
    async ({ collectorId, messageId, contacts }) => {
      try {
        const result = await client.addBulkMessageRecipients(collectorId, messageId, contacts);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                success: true,
                message: `Added ${result.succeeded.length} recipients, ${result.failed.length} failed`,
                result
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
