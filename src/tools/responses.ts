/**
 * Response Tools
 *
 * MCP tools for survey response management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerResponseTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Responses
  server.tool(
    'surveymonkey_list_responses',
    `List responses for a survey.

Returns a list of response IDs. Use get_response_details for full data.`,
    {
      surveyId: z.string().describe('Survey ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
      status: z.enum(['completed', 'partial', 'overquota', 'disqualified']).optional().describe('Filter by status'),
      startCreatedAt: z.string().optional().describe('Filter by start date (ISO 8601)'),
      endCreatedAt: z.string().optional().describe('Filter by end date (ISO 8601)'),
    },
    async ({ surveyId, ...params }) => {
      try {
        const result = await client.listResponses(surveyId, params);
        return formatResponse(result, 'json', 'responses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Response
  server.tool(
    'surveymonkey_get_response',
    `Get basic information about a response.`,
    {
      surveyId: z.string().describe('Survey ID'),
      responseId: z.string().describe('Response ID'),
    },
    async ({ surveyId, responseId }) => {
      try {
        const result = await client.getResponse(surveyId, responseId);
        return formatResponse(result, 'json', 'response');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Response Details
  server.tool(
    'surveymonkey_get_response_details',
    `Get full response details including all answers.

Returns the complete response with all question answers.`,
    {
      surveyId: z.string().describe('Survey ID'),
      responseId: z.string().describe('Response ID'),
    },
    async ({ surveyId, responseId }) => {
      try {
        const result = await client.getResponseDetails(surveyId, responseId);
        return formatResponse(result, 'json', 'response');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Bulk Responses
  server.tool(
    'surveymonkey_get_bulk_responses',
    `Get all responses with full details in bulk.

Returns paginated responses with complete answer data.`,
    {
      surveyId: z.string().describe('Survey ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ surveyId, ...params }) => {
      try {
        const result = await client.getBulkResponses(surveyId, params);
        return formatResponse(result, 'json', 'responses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Response
  server.tool(
    'surveymonkey_delete_response',
    `Delete a response from a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      responseId: z.string().describe('Response ID'),
    },
    async ({ surveyId, responseId }) => {
      try {
        await client.deleteResponse(surveyId, responseId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Response ${responseId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Collector Responses
  server.tool(
    'surveymonkey_list_collector_responses',
    `List responses collected by a specific collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ collectorId, ...params }) => {
      try {
        const result = await client.listCollectorResponses(collectorId, params);
        return formatResponse(result, 'json', 'responses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Collector Bulk Responses
  server.tool(
    'surveymonkey_get_collector_bulk_responses',
    `Get all responses from a collector with full details.`,
    {
      collectorId: z.string().describe('Collector ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ collectorId, ...params }) => {
      try {
        const result = await client.getCollectorBulkResponses(collectorId, params);
        return formatResponse(result, 'json', 'responses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete All Collector Responses
  server.tool(
    'surveymonkey_delete_collector_responses',
    `Delete all responses from a collector.

WARNING: This permanently deletes all responses collected by this collector.`,
    {
      collectorId: z.string().describe('Collector ID'),
    },
    async ({ collectorId }) => {
      try {
        await client.deleteCollectorResponses(collectorId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `All responses from collector ${collectorId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
