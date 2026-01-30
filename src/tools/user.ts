/**
 * User Tools
 *
 * MCP tools for user account information.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerUserTools(server: McpServer, client: SurveyMonkeyClient): void {
  // Get Current User
  server.tool(
    'surveymonkey_get_current_user',
    `Get the current authenticated user's account information.

Returns details about the authenticated user including:
- User ID and username
- Email address
- Account type and plan
- Date created and last login`,
    {},
    async () => {
      try {
        const result = await client.getCurrentUser();
        return formatResponse(result, 'json', 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Test Connection
  server.tool(
    'surveymonkey_test_connection',
    `Test the connection to the SurveyMonkey API.

Verifies that the access token is valid and the API is reachable.`,
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                success: result.connected,
                message: result.message,
                user: result.user,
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
