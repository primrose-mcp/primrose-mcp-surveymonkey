/**
 * Group Tools
 *
 * MCP tools for team and group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerGroupTools(server: McpServer, client: SurveyMonkeyClient): void {
  // List Groups
  server.tool(
    'surveymonkey_list_groups',
    `List all groups/teams in the account.

Groups represent teams within a SurveyMonkey account.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async (params) => {
      try {
        const result = await client.listGroups(params);
        return formatResponse(result, 'json', 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Group
  server.tool(
    'surveymonkey_get_group',
    `Get details for a specific group.`,
    {
      groupId: z.string().describe('Group ID'),
    },
    async ({ groupId }) => {
      try {
        const result = await client.getGroup(groupId);
        return formatResponse(result, 'json', 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Group Members
  server.tool(
    'surveymonkey_list_group_members',
    `List members of a group.`,
    {
      groupId: z.string().describe('Group ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async ({ groupId, ...params }) => {
      try {
        const result = await client.listGroupMembers(groupId, params);
        return formatResponse(result, 'json', 'members');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Group Member
  server.tool(
    'surveymonkey_get_group_member',
    `Get details for a specific group member.`,
    {
      groupId: z.string().describe('Group ID'),
      memberId: z.string().describe('Member ID'),
    },
    async ({ groupId, memberId }) => {
      try {
        const result = await client.getGroupMember(groupId, memberId);
        return formatResponse(result, 'json', 'member');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
