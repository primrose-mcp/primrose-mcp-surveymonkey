# SurveyMonkey MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/surveymonkey)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange)](https://workers.cloudflare.com/)

A Model Context Protocol (MCP) server for SurveyMonkey, enabling survey creation, response collection, and data analysis.

## Features

- **Surveys** - Survey creation and management
- **Questions** - Question design and configuration
- **Responses** - Response collection and analysis
- **Collectors** - Distribution channel management
- **Contacts** - Contact list management
- **Webhooks** - Event notification configuration
- **Groups** - Team and group management
- **Folders** - Survey organization
- **User** - User account information

## Quick Start

### Recommended: Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const client = new PrimroseMCP({
  server: 'surveymonkey',
  credentials: {
    accessToken: 'your-surveymonkey-access-token'
  }
});
```

### Manual Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Deploy to Cloudflare Workers:
   ```bash
   npm run deploy
   ```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-SurveyMonkey-Access-Token` | OAuth access token for SurveyMonkey API |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-SurveyMonkey-Base-URL` | Override API base URL |

## Available Tools

### Surveys
- `surveymonkey_list_surveys` - List all surveys
- `surveymonkey_get_survey` - Get survey details
- `surveymonkey_create_survey` - Create a new survey
- `surveymonkey_update_survey` - Update survey settings
- `surveymonkey_delete_survey` - Delete a survey
- `surveymonkey_get_survey_details` - Get full survey with questions
- `surveymonkey_list_survey_pages` - List survey pages

### Questions
- `surveymonkey_list_questions` - List questions on a page
- `surveymonkey_get_question` - Get question details
- `surveymonkey_create_question` - Create a question
- `surveymonkey_update_question` - Update a question
- `surveymonkey_delete_question` - Delete a question

### Responses
- `surveymonkey_list_responses` - List survey responses
- `surveymonkey_get_response` - Get response details
- `surveymonkey_get_response_details` - Get full response with answers
- `surveymonkey_bulk_get_responses` - Bulk retrieve responses
- `surveymonkey_create_response` - Create a response

### Collectors
- `surveymonkey_list_collectors` - List survey collectors
- `surveymonkey_get_collector` - Get collector details
- `surveymonkey_create_collector` - Create a collector
- `surveymonkey_update_collector` - Update collector settings
- `surveymonkey_delete_collector` - Delete a collector
- `surveymonkey_list_collector_messages` - List collector messages
- `surveymonkey_create_collector_message` - Create message
- `surveymonkey_send_collector_message` - Send message

### Contacts
- `surveymonkey_list_contact_lists` - List contact lists
- `surveymonkey_get_contact_list` - Get contact list details
- `surveymonkey_create_contact_list` - Create contact list
- `surveymonkey_list_contacts` - List contacts in a list
- `surveymonkey_create_contact` - Add a contact
- `surveymonkey_bulk_create_contacts` - Bulk add contacts

### Webhooks
- `surveymonkey_list_webhooks` - List webhooks
- `surveymonkey_get_webhook` - Get webhook details
- `surveymonkey_create_webhook` - Create a webhook
- `surveymonkey_update_webhook` - Update webhook
- `surveymonkey_delete_webhook` - Delete webhook

### Groups
- `surveymonkey_list_groups` - List groups
- `surveymonkey_get_group` - Get group details
- `surveymonkey_list_group_members` - List group members

### Folders
- `surveymonkey_list_folders` - List folders
- `surveymonkey_create_folder` - Create a folder

### User
- `surveymonkey_get_user` - Get current user information

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type checking
npm run typecheck

# Deploy to Cloudflare
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [SurveyMonkey API Documentation](https://developer.surveymonkey.com/api/v3/)
- [SurveyMonkey Developer Portal](https://developer.surveymonkey.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
