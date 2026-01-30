/**
 * Contact Tools
 *
 * MCP tools for contact and contact list management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SurveyMonkeyClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerContactTools(server: McpServer, client: SurveyMonkeyClient): void {
  // =========================================================================
  // Contact Lists
  // =========================================================================

  // List Contact Lists
  server.tool(
    'surveymonkey_list_contact_lists',
    `List all contact lists.`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async (params) => {
      try {
        const result = await client.listContactLists(params);
        return formatResponse(result, 'json', 'contact_lists');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Contact List
  server.tool(
    'surveymonkey_get_contact_list',
    `Get details for a specific contact list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
    },
    async ({ contactListId }) => {
      try {
        const result = await client.getContactList(contactListId);
        return formatResponse(result, 'json', 'contact_list');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Contact List
  server.tool(
    'surveymonkey_create_contact_list',
    `Create a new contact list.`,
    {
      name: z.string().describe('Contact list name'),
    },
    async ({ name }) => {
      try {
        const result = await client.createContactList({ name });
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact list created', contactList: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Contact List
  server.tool(
    'surveymonkey_update_contact_list',
    `Update a contact list name.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      name: z.string().describe('New name'),
    },
    async ({ contactListId, name }) => {
      try {
        const result = await client.updateContactList(contactListId, { name });
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact list updated', contactList: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Contact List
  server.tool(
    'surveymonkey_delete_contact_list',
    `Delete a contact list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
    },
    async ({ contactListId }) => {
      try {
        await client.deleteContactList(contactListId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Contact list ${contactListId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Contact List
  server.tool(
    'surveymonkey_copy_contact_list',
    `Create a copy of an existing contact list.`,
    {
      contactListId: z.string().describe('Contact list ID to copy'),
    },
    async ({ contactListId }) => {
      try {
        const result = await client.copyContactList(contactListId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact list copied', contactList: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Merge Contact Lists
  server.tool(
    'surveymonkey_merge_contact_lists',
    `Merge contacts from another list into this list.`,
    {
      contactListId: z.string().describe('Target contact list ID'),
      sourceListId: z.string().describe('Source contact list ID to merge from'),
    },
    async ({ contactListId, sourceListId }) => {
      try {
        const result = await client.mergeContactLists(contactListId, sourceListId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact lists merged', contactList: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // =========================================================================
  // Contacts in Lists
  // =========================================================================

  // List Contacts
  server.tool(
    'surveymonkey_list_contacts',
    `List contacts in a contact list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
      status: z.string().optional().describe('Filter by status'),
      search: z.string().optional().describe('Search query'),
    },
    async ({ contactListId, ...params }) => {
      try {
        const result = await client.listContacts(contactListId, params);
        return formatResponse(result, 'json', 'contacts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Contact
  server.tool(
    'surveymonkey_get_contact',
    `Get a specific contact from a list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      contactId: z.string().describe('Contact ID'),
    },
    async ({ contactListId, contactId }) => {
      try {
        const result = await client.getContact(contactListId, contactId);
        return formatResponse(result, 'json', 'contact');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Contact
  server.tool(
    'surveymonkey_create_contact',
    `Add a contact to a contact list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      email: z.string().email().optional().describe('Email address'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      phoneNumber: z.string().optional().describe('Phone number'),
    },
    async ({ contactListId, ...input }) => {
      try {
        const result = await client.createContact(contactListId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact created', contact: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Contact
  server.tool(
    'surveymonkey_update_contact',
    `Update a contact in a list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      contactId: z.string().describe('Contact ID'),
      email: z.string().email().optional().describe('Email address'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      phoneNumber: z.string().optional().describe('Phone number'),
    },
    async ({ contactListId, contactId, ...input }) => {
      try {
        const result = await client.updateContact(contactListId, contactId, input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact updated', contact: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Contact
  server.tool(
    'surveymonkey_delete_contact',
    `Remove a contact from a list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      contactId: z.string().describe('Contact ID'),
    },
    async ({ contactListId, contactId }) => {
      try {
        await client.deleteContact(contactListId, contactId);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: `Contact ${contactId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Bulk Create Contacts
  server.tool(
    'surveymonkey_bulk_create_contacts',
    `Add multiple contacts to a contact list.`,
    {
      contactListId: z.string().describe('Contact list ID'),
      contacts: z.array(z.object({
        email: z.string().email().optional(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        phoneNumber: z.string().optional(),
      })).describe('Array of contacts'),
      updateExisting: z.boolean().default(false).optional().describe('Update existing contacts with same email'),
    },
    async ({ contactListId, contacts, updateExisting }) => {
      try {
        const result = await client.bulkCreateContacts(contactListId, contacts, updateExisting);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                success: true,
                message: `Created ${result.succeeded.length} contacts, ${result.failed.length} failed`,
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

  // =========================================================================
  // Global Contacts
  // =========================================================================

  // List Global Contacts
  server.tool(
    'surveymonkey_list_global_contacts',
    `List all contacts across the account (not in a specific list).`,
    {
      page: z.number().int().min(1).default(1).optional(),
      perPage: z.number().int().min(1).max(100).default(50).optional(),
    },
    async (params) => {
      try {
        const result = await client.listGlobalContacts(params);
        return formatResponse(result, 'json', 'contacts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Global Contact
  server.tool(
    'surveymonkey_create_global_contact',
    `Create a contact not tied to a specific list.`,
    {
      email: z.string().email().optional().describe('Email address'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      phoneNumber: z.string().optional().describe('Phone number'),
    },
    async (input) => {
      try {
        const result = await client.createGlobalContact(input);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ success: true, message: 'Contact created', contact: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
