/**
 * Question Tools
 *
 * MCP tools for survey question management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const questionFamilyEnum = z.enum([
  'single_choice',
  'multiple_choice',
  'matrix',
  'open_ended',
  'demographic',
  'datetime',
  'presentation',
]);

const questionSubtypeEnum = z.enum([
  'vertical',
  'horiz',
  'menu',
  'single',
  'rating',
  'ranking',
  'multi',
  'numerical',
  'essay',
  'international',
  'us',
  'both',
  'date_only',
  'time_only',
  'descriptive_text',
  'image',
]);

export function registerQuestionTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Questions
  server.tool(
    'surveymonkey_list_questions',
    `List questions on a survey page.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ surveyId, pageId, ...params }) => {
      try {
        const result = await client.listSurveyQuestions(surveyId, pageId, params);
        return formatResponse(result, 'json', 'questions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Question
  server.tool(
    'surveymonkey_get_question',
    `Get a specific question from a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      questionId: z.string().describe('Question ID'),
    },
    async ({ surveyId, pageId, questionId }) => {
      try {
        const result = await client.getSurveyQuestion(surveyId, pageId, questionId);
        return formatResponse(result, 'json', 'question');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Question
  server.tool(
    'surveymonkey_create_question',
    `Create a new question on a survey page.

Question families and their subtypes:
- single_choice: vertical, horiz, menu
- multiple_choice: vertical
- matrix: single, rating, ranking, menu, multi
- open_ended: single, multi, numerical, essay
- demographic: international, us
- datetime: both, date_only, time_only
- presentation: descriptive_text, image`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      heading: z.string().describe('Question text'),
      family: questionFamilyEnum.describe('Question family'),
      subtype: questionSubtypeEnum.describe('Question subtype'),
      position: z.number().int().optional().describe('Question position'),
      required: z.boolean().optional().describe('Is answer required'),
      answers: z
        .object({
          choices: z
            .array(
              z.object({
                text: z.string(),
                position: z.number().optional(),
                weight: z.number().optional(),
              })
            )
            .optional(),
        })
        .optional()
        .describe('Answer choices (for choice questions)'),
    },
    async ({ surveyId, pageId, ...input }) => {
      try {
        const result = await client.createSurveyQuestion(surveyId, pageId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Question created', question: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Question
  server.tool(
    'surveymonkey_update_question',
    `Update an existing question.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      questionId: z.string().describe('Question ID'),
      heading: z.string().optional().describe('New question text'),
      position: z.number().int().optional().describe('New position'),
      required: z.boolean().optional().describe('Is answer required'),
      visible: z.boolean().optional().describe('Is question visible'),
    },
    async ({ surveyId, pageId, questionId, ...input }) => {
      try {
        const result = await client.updateSurveyQuestion(surveyId, pageId, questionId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Question updated', question: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Question
  server.tool(
    'surveymonkey_delete_question',
    `Delete a question from a survey.`,
    {
      surveyId: z.string().describe('Survey ID'),
      pageId: z.string().describe('Page ID'),
      questionId: z.string().describe('Question ID'),
    },
    async ({ surveyId, pageId, questionId }) => {
      try {
        await client.deleteSurveyQuestion(surveyId, pageId, questionId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Question ${questionId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
