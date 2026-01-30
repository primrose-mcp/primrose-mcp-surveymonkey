/**
 * Survey Tools
 *
 * MCP tools for survey management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerSurveyTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Surveys
  server.tool(
    'surveymonkey_list_surveys',
    `List surveys from SurveyMonkey with pagination and filtering.

Returns a paginated list of surveys owned or shared with the authenticated user.

Args:
  - page: Page number (default: 1)
  - perPage: Number of surveys per page (1-100, default: 50)
  - title: Filter by survey title
  - folderId: Filter by folder ID
  - sortBy: Field to sort by (title, date_modified, num_responses)
  - sortOrder: Sort order (asc, desc)`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      perPage: z.number().int().min(1).max(100).default(50).describe('Items per page'),
      title: z.string().optional().describe('Filter by title'),
      folderId: z.string().optional().describe('Filter by folder ID'),
      sortBy: z.string().optional().describe('Sort field'),
      sortOrder: z.enum(['asc', 'desc']).optional().describe('Sort order'),
    },
    async (params) => {
      try {
        const result = await client.listSurveys(params);
        return formatResponse(result, 'json', 'surveys');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Survey
  server.tool(
    'surveymonkey_get_survey',
    `Get a single survey by ID.

Returns basic survey information.`,
    {
      surveyId: z.string().describe('Survey ID'),
    },
    async ({ surveyId }) => {
      try {
        const result = await client.getSurvey(surveyId);
        return formatResponse(result, 'json', 'survey');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Survey Details
  server.tool(
    'surveymonkey_get_survey_details',
    `Get complete survey details including all pages and questions.

Returns an expanded view of the survey with all pages and questions.`,
    {
      surveyId: z.string().describe('Survey ID'),
    },
    async ({ surveyId }) => {
      try {
        const result = await client.getSurveyDetails(surveyId);
        return formatResponse(result, 'json', 'survey');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Survey
  server.tool(
    'surveymonkey_create_survey',
    `Create a new survey.

Creates an empty survey or one from a template/existing survey.`,
    {
      title: z.string().describe('Survey title'),
      nickname: z.string().optional().describe('Internal nickname'),
      language: z.string().optional().describe('Survey language code'),
      folderId: z.string().optional().describe('Folder to place survey in'),
      fromTemplateId: z.string().optional().describe('Create from template ID'),
      fromSurveyId: z.string().optional().describe('Copy from existing survey ID'),
    },
    async (params) => {
      try {
        const result = await client.createSurvey(params);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Survey created', survey: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Survey
  server.tool(
    'surveymonkey_update_survey',
    `Update an existing survey.

Modifies survey title, nickname, or language.`,
    {
      surveyId: z.string().describe('Survey ID'),
      title: z.string().optional().describe('New title'),
      nickname: z.string().optional().describe('New nickname'),
      language: z.string().optional().describe('New language code'),
      folderId: z.string().optional().describe('Move to folder'),
    },
    async ({ surveyId, ...input }) => {
      try {
        const result = await client.updateSurvey(surveyId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Survey updated', survey: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Survey
  server.tool(
    'surveymonkey_delete_survey',
    `Delete a survey.

Permanently deletes a survey and all its responses.`,
    {
      surveyId: z.string().describe('Survey ID'),
    },
    async ({ surveyId }) => {
      try {
        await client.deleteSurvey(surveyId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Survey ${surveyId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Survey Pages
  server.tool(
    'surveymonkey_list_survey_pages',
    `List pages in a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ surveyId, ...params }) => {
      try {
        const result = await client.listSurveyPages(surveyId, params);
        return formatResponse(result, 'json', 'pages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Survey Page
  server.tool(
    'surveymonkey_get_survey_page',
    `Get a specific page from a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
    },
    async ({ surveyId, pageId }) => {
      try {
        const result = await client.getSurveyPage(surveyId, pageId);
        return formatResponse(result, 'json', 'page');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Survey Page
  server.tool(
    'surveymonkey_create_survey_page',
    `Create a new page in a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      title: z.string().describe('Page title'),
      description: z.string().optional().describe('Page description'),
      position: z.number().int().optional().describe('Page position'),
    },
    async ({ surveyId, ...input }) => {
      try {
        const result = await client.createSurveyPage(surveyId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Page created', page: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Survey Page
  server.tool(
    'surveymonkey_update_survey_page',
    `Update a survey page.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      title: z.string().optional().describe('New title'),
      description: z.string().optional().describe('New description'),
      position: z.number().int().optional().describe('New position'),
    },
    async ({ surveyId, pageId, ...input }) => {
      try {
        const result = await client.updateSurveyPage(surveyId, pageId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Page updated', page: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Survey Page
  server.tool(
    'surveymonkey_delete_survey_page',
    `Delete a page from a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
    },
    async ({ surveyId, pageId }) => {
      try {
        await client.deleteSurveyPage(surveyId, pageId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Page ${pageId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
