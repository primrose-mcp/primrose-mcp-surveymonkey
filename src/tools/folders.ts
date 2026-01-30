/**
 * Folder, Category, and Template Tools
 *
 * MCP tools for survey organization and templates.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerFolderTools(server: McpServer, client: SurveyMonkeyClient): void {
  // =========================================================================
  // Survey Folders
  // =========================================================================

  // List Survey Folders
  server.tool(
    'surveymonkey_list_survey_folders',
    `List all survey folders.

Folders help organize surveys within the account.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async (params) => {
      try {
        const result = await client.listSurveyFolders(params);
        return formatResponse(result, 'json', 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Survey Folder
  server.tool(
    'surveymonkey_create_survey_folder',
    `Create a new survey folder.`,
    {
      title: z.string().describe('Folder title'),
    },
    async ({ title }) => {
      try {
        const result = await client.createSurveyFolder({ title });
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Folder created', folder: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // =========================================================================
  // Survey Categories
  // =========================================================================

  // List Survey Categories
  server.tool(
    'surveymonkey_list_survey_categories',
    `List available survey categories.

Categories are predefined groupings for survey templates.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
      language: z.string().optional().describe('Language code for categories'),
    },
    async (params) => {
      try {
        const result = await client.listSurveyCategories(params);
        return formatResponse(result, 'json', 'categories');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // =========================================================================
  // Survey Templates
  // =========================================================================

  // List Survey Templates
  server.tool(
    'surveymonkey_list_survey_templates',
    `List available survey templates.

Templates can be used as starting points for new surveys.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
      category: z.string().optional().describe('Filter by category'),
      language: z.string().optional().describe('Language code'),
    },
    async (params) => {
      try {
        const result = await client.listSurveyTemplates(params);
        return formatResponse(result, 'json', 'templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Survey Template
  server.tool(
    'surveymonkey_get_survey_template',
    `Get details for a specific survey template.`,
    {
      templateId: z.string().describe('Template ID'),
      language: z.string().optional().describe('Language code'),
    },
    async ({ templateId, language }) => {
      try {
        const result = await client.getSurveyTemplate(templateId, language);
        return formatResponse(result, 'json', 'template');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
