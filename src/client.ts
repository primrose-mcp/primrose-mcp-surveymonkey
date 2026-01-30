/**
 * SurveyMonkey API Client
 *
 * This file handles all HTTP communication with the SurveyMonkey API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different access tokens.
 */

import type {
  Collector,
  CollectorCreateInput,
  CollectorMessage,
  CollectorUpdateInput,
  Contact,
  ContactCreateInput,
  ContactList,
  ContactListCreateInput,
  ContactListUpdateInput,
  ContactUpdateInput,
  FolderCreateInput,
  Group,
  GroupMember,
  MessageCreateInput,
  MessageUpdateInput,
  PageCreateInput,
  PageUpdateInput,
  PaginatedResponse,
  PaginationParams,
  Question,
  QuestionCreateInput,
  QuestionUpdateInput,
  RecipientCreateInput,
  MessageRecipient,
  Survey,
  SurveyCategory,
  SurveyCreateInput,
  SurveyDetails,
  SurveyFolder,
  SurveyPage,
  SurveyResponse,
  SurveyTemplate,
  SurveyUpdateInput,
  User,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
  ResponseCreateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, SurveyMonkeyApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.surveymonkey.com/v3';

// =============================================================================
// SurveyMonkey Client Interface
// =============================================================================

export interface SurveyMonkeyClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string; user?: User }>;

  // User
  getCurrentUser(): Promise<User>;

  // Surveys
  listSurveys(params?: PaginationParams & { title?: string; folderId?: string; sortBy?: string; sortOrder?: 'asc' | 'desc' }): Promise<PaginatedResponse<Survey>>;
  getSurvey(surveyId: string): Promise<Survey>;
  getSurveyDetails(surveyId: string): Promise<SurveyDetails>;
  createSurvey(input: SurveyCreateInput): Promise<Survey>;
  updateSurvey(surveyId: string, input: SurveyUpdateInput): Promise<Survey>;
  deleteSurvey(surveyId: string): Promise<void>;

  // Survey Pages
  listSurveyPages(surveyId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyPage>>;
  getSurveyPage(surveyId: string, pageId: string): Promise<SurveyPage>;
  createSurveyPage(surveyId: string, input: PageCreateInput): Promise<SurveyPage>;
  updateSurveyPage(surveyId: string, pageId: string, input: PageUpdateInput): Promise<SurveyPage>;
  deleteSurveyPage(surveyId: string, pageId: string): Promise<void>;

  // Survey Questions
  listSurveyQuestions(surveyId: string, pageId: string, params?: PaginationParams): Promise<PaginatedResponse<Question>>;
  getSurveyQuestion(surveyId: string, pageId: string, questionId: string): Promise<Question>;
  createSurveyQuestion(surveyId: string, pageId: string, input: QuestionCreateInput): Promise<Question>;
  updateSurveyQuestion(surveyId: string, pageId: string, questionId: string, input: QuestionUpdateInput): Promise<Question>;
  deleteSurveyQuestion(surveyId: string, pageId: string, questionId: string): Promise<void>;

  // Responses
  listResponses(surveyId: string, params?: PaginationParams & { status?: string; startCreatedAt?: string; endCreatedAt?: string }): Promise<PaginatedResponse<SurveyResponse>>;
  getResponse(surveyId: string, responseId: string): Promise<SurveyResponse>;
  getResponseDetails(surveyId: string, responseId: string): Promise<SurveyResponse>;
  getBulkResponses(surveyId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>>;
  createResponse(surveyId: string, input: ResponseCreateInput): Promise<SurveyResponse>;
  deleteResponse(surveyId: string, responseId: string): Promise<void>;

  // Collector Responses
  listCollectorResponses(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>>;
  getCollectorResponse(collectorId: string, responseId: string): Promise<SurveyResponse>;
  getCollectorBulkResponses(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>>;
  deleteCollectorResponses(collectorId: string): Promise<void>;

  // Collectors
  listCollectors(surveyId: string, params?: PaginationParams & { name?: string; type?: string }): Promise<PaginatedResponse<Collector>>;
  getCollector(collectorId: string): Promise<Collector>;
  createCollector(surveyId: string, input: CollectorCreateInput): Promise<Collector>;
  updateCollector(collectorId: string, input: CollectorUpdateInput): Promise<Collector>;
  deleteCollector(collectorId: string): Promise<void>;

  // Collector Messages
  listCollectorMessages(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<CollectorMessage>>;
  getCollectorMessage(collectorId: string, messageId: string): Promise<CollectorMessage>;
  createCollectorMessage(collectorId: string, input: MessageCreateInput): Promise<CollectorMessage>;
  updateCollectorMessage(collectorId: string, messageId: string, input: MessageUpdateInput): Promise<CollectorMessage>;
  sendCollectorMessage(collectorId: string, messageId: string): Promise<CollectorMessage>;

  // Message Recipients
  listMessageRecipients(collectorId: string, messageId: string, params?: PaginationParams): Promise<PaginatedResponse<MessageRecipient>>;
  addMessageRecipient(collectorId: string, messageId: string, input: RecipientCreateInput): Promise<MessageRecipient>;
  addBulkMessageRecipients(collectorId: string, messageId: string, contacts: RecipientCreateInput[]): Promise<{ succeeded: MessageRecipient[]; failed: unknown[] }>;

  // Contact Lists
  listContactLists(params?: PaginationParams): Promise<PaginatedResponse<ContactList>>;
  getContactList(contactListId: string): Promise<ContactList>;
  createContactList(input: ContactListCreateInput): Promise<ContactList>;
  updateContactList(contactListId: string, input: ContactListUpdateInput): Promise<ContactList>;
  deleteContactList(contactListId: string): Promise<void>;
  copyContactList(contactListId: string): Promise<ContactList>;
  mergeContactLists(contactListId: string, sourceListId: string): Promise<ContactList>;

  // Contacts
  listContacts(contactListId: string, params?: PaginationParams & { status?: string; search?: string }): Promise<PaginatedResponse<Contact>>;
  getContact(contactListId: string, contactId: string): Promise<Contact>;
  createContact(contactListId: string, input: ContactCreateInput): Promise<Contact>;
  updateContact(contactListId: string, contactId: string, input: ContactUpdateInput): Promise<Contact>;
  deleteContact(contactListId: string, contactId: string): Promise<void>;
  bulkCreateContacts(contactListId: string, contacts: ContactCreateInput[], updateExisting?: boolean): Promise<{ succeeded: Contact[]; failed: unknown[] }>;
  getBulkContacts(contactListId: string, params?: PaginationParams): Promise<PaginatedResponse<Contact>>;

  // Global Contacts
  listGlobalContacts(params?: PaginationParams): Promise<PaginatedResponse<Contact>>;
  createGlobalContact(input: ContactCreateInput): Promise<Contact>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>>;
  getWebhook(webhookId: string): Promise<Webhook>;
  createWebhook(input: WebhookCreateInput): Promise<Webhook>;
  updateWebhook(webhookId: string, input: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(webhookId: string): Promise<void>;

  // Groups (Teams)
  listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>>;
  getGroup(groupId: string): Promise<Group>;
  listGroupMembers(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<GroupMember>>;
  getGroupMember(groupId: string, memberId: string): Promise<GroupMember>;

  // Survey Folders
  listSurveyFolders(params?: PaginationParams): Promise<PaginatedResponse<SurveyFolder>>;
  createSurveyFolder(input: FolderCreateInput): Promise<SurveyFolder>;

  // Survey Categories & Templates
  listSurveyCategories(params?: PaginationParams & { language?: string }): Promise<PaginatedResponse<SurveyCategory>>;
  listSurveyTemplates(params?: PaginationParams & { category?: string; language?: string }): Promise<PaginatedResponse<SurveyTemplate>>;
  getSurveyTemplate(templateId: string, language?: string): Promise<SurveyTemplate>;
}

// =============================================================================
// API Response Types
// =============================================================================

interface SurveyMonkeyListResponse<T> {
  data: T[];
  per_page: number;
  page: number;
  total: number;
  links?: {
    self?: string;
    prev?: string;
    next?: string;
    first?: string;
    last?: string;
  };
}

// =============================================================================
// SurveyMonkey Client Implementation
// =============================================================================

class SurveyMonkeyClientImpl implements SurveyMonkeyClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (this.credentials.accessToken) {
      return {
        Authorization: `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-SurveyMonkey-Access-Token header.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your access token.');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.error?.message || errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new SurveyMonkeyApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildPaginationQuery(params?: PaginationParams): URLSearchParams {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.perPage) query.set('per_page', String(params.perPage));
    return query;
  }

  private mapListResponse<T, R>(
    response: SurveyMonkeyListResponse<T>,
    mapper: (item: T) => R
  ): PaginatedResponse<R> {
    return {
      items: response.data.map(mapper),
      count: response.data.length,
      total: response.total,
      hasMore: response.page * response.per_page < response.total,
      page: response.page,
      perPage: response.per_page,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string; user?: User }> {
    try {
      const user = await this.getCurrentUser();
      return { connected: true, message: 'Successfully connected to SurveyMonkey', user };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // User
  // ===========================================================================

  async getCurrentUser(): Promise<User> {
    const response = await this.request<{
      id: string;
      username: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      language?: string;
      account_type?: string;
      date_created?: string;
      date_last_login?: string;
      href: string;
    }>('/users/me');

    return {
      id: response.id,
      username: response.username,
      firstName: response.first_name,
      lastName: response.last_name,
      email: response.email,
      language: response.language,
      accountType: response.account_type,
      dateCreated: response.date_created,
      dateLastLogin: response.date_last_login,
      href: response.href,
    };
  }

  // ===========================================================================
  // Surveys
  // ===========================================================================

  async listSurveys(params?: PaginationParams & { title?: string; folderId?: string; sortBy?: string; sortOrder?: 'asc' | 'desc' }): Promise<PaginatedResponse<Survey>> {
    const query = this.buildPaginationQuery(params);
    if (params?.title) query.set('title', params.title);
    if (params?.folderId) query.set('folder_id', params.folderId);
    if (params?.sortBy) query.set('sort_by', params.sortBy);
    if (params?.sortOrder) query.set('sort_order', params.sortOrder.toUpperCase());

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      title: string;
      nickname?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
    }>>(`/surveys?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      title: item.title,
      nickname: item.nickname,
      href: item.href,
      dateCreated: item.date_created,
      dateModified: item.date_modified,
    }));
  }

  async getSurvey(surveyId: string): Promise<Survey> {
    const response = await this.request<{
      id: string;
      title: string;
      nickname?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      language?: string;
      question_count?: number;
      page_count?: number;
      response_count?: number;
      folder_id?: string;
      preview?: string;
      edit_url?: string;
      collect_url?: string;
      analyze_url?: string;
      summary_url?: string;
    }>(`/surveys/${surveyId}`);

    return {
      id: response.id,
      title: response.title,
      nickname: response.nickname,
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      language: response.language,
      questionCount: response.question_count,
      pageCount: response.page_count,
      responseCount: response.response_count,
      folderId: response.folder_id,
      previewUrl: response.preview,
      editUrl: response.edit_url,
      collectUrl: response.collect_url,
      analyzeUrl: response.analyze_url,
      summaryUrl: response.summary_url,
    };
  }

  async getSurveyDetails(surveyId: string): Promise<SurveyDetails> {
    const response = await this.request<{
      id: string;
      title: string;
      nickname?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      language?: string;
      question_count?: number;
      page_count?: number;
      response_count?: number;
      folder_id?: string;
      preview?: string;
      edit_url?: string;
      collect_url?: string;
      analyze_url?: string;
      summary_url?: string;
      custom_variables?: Record<string, string>;
      pages?: Array<{
        id: string;
        title: string;
        description?: string;
        position: number;
        href: string;
        question_count?: number;
        questions?: Array<{
          id: string;
          heading: string;
          position: number;
          family: string;
          subtype: string;
          href: string;
          required?: boolean;
          visible?: boolean;
          answers?: {
            choices?: Array<{ id?: string; text: string; position?: number; weight?: number; is_na?: boolean; visible?: boolean }>;
            rows?: Array<{ id?: string; text: string; position?: number; required?: boolean; visible?: boolean }>;
            cols?: Array<{ id?: string; text: string; position?: number; visible?: boolean }>;
            other?: { id?: string; text: string; visible?: boolean; is_answer_choice?: boolean; apply_all_rows?: boolean };
          };
          validation?: { type?: string; min?: number; max?: number; sum?: number; sum_text?: string };
        }>;
      }>;
    }>(`/surveys/${surveyId}/details`);

    return {
      id: response.id,
      title: response.title,
      nickname: response.nickname,
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      language: response.language,
      questionCount: response.question_count,
      pageCount: response.page_count,
      responseCount: response.response_count,
      folderId: response.folder_id,
      previewUrl: response.preview,
      editUrl: response.edit_url,
      collectUrl: response.collect_url,
      analyzeUrl: response.analyze_url,
      summaryUrl: response.summary_url,
      customVariables: response.custom_variables,
      pages: (response.pages || []).map((page) => ({
        id: page.id,
        title: page.title,
        description: page.description,
        position: page.position,
        href: page.href,
        questionCount: page.question_count,
        questions: page.questions?.map((q) => ({
          id: q.id,
          heading: q.heading,
          position: q.position,
          family: q.family as Question['family'],
          subtype: q.subtype as Question['subtype'],
          href: q.href,
          required: q.required,
          visible: q.visible,
          answers: q.answers ? {
            choices: q.answers.choices?.map((c) => ({
              id: c.id,
              text: c.text,
              position: c.position,
              weight: c.weight,
              isNa: c.is_na,
              visible: c.visible,
            })),
            rows: q.answers.rows?.map((r) => ({
              id: r.id,
              text: r.text,
              position: r.position,
              required: r.required,
              visible: r.visible,
            })),
            cols: q.answers.cols?.map((c) => ({
              id: c.id,
              text: c.text,
              position: c.position,
              visible: c.visible,
            })),
            other: q.answers.other ? {
              id: q.answers.other.id,
              text: q.answers.other.text,
              visible: q.answers.other.visible,
              isAnswerChoice: q.answers.other.is_answer_choice,
              applyAllRows: q.answers.other.apply_all_rows,
            } : undefined,
          } : undefined,
          validation: q.validation ? {
            type: q.validation.type,
            min: q.validation.min,
            max: q.validation.max,
            sum: q.validation.sum,
            sumText: q.validation.sum_text,
          } : undefined,
        })),
      })),
    };
  }

  async createSurvey(input: SurveyCreateInput): Promise<Survey> {
    const body: Record<string, unknown> = { title: input.title };
    if (input.nickname) body.nickname = input.nickname;
    if (input.language) body.language = input.language;
    if (input.folderId) body.folder_id = input.folderId;
    if (input.fromTemplateId) body.from_template_id = input.fromTemplateId;
    if (input.fromSurveyId) body.from_survey_id = input.fromSurveyId;

    const response = await this.request<{
      id: string;
      title: string;
      nickname?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
    }>('/surveys', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      title: response.title,
      nickname: response.nickname,
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
    };
  }

  async updateSurvey(surveyId: string, input: SurveyUpdateInput): Promise<Survey> {
    const body: Record<string, unknown> = {};
    if (input.title) body.title = input.title;
    if (input.nickname) body.nickname = input.nickname;
    if (input.language) body.language = input.language;
    if (input.folderId) body.folder_id = input.folderId;

    const response = await this.request<{
      id: string;
      title: string;
      nickname?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
    }>(`/surveys/${surveyId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      title: response.title,
      nickname: response.nickname,
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
    };
  }

  async deleteSurvey(surveyId: string): Promise<void> {
    await this.request(`/surveys/${surveyId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Survey Pages
  // ===========================================================================

  async listSurveyPages(surveyId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyPage>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      title: string;
      description?: string;
      position: number;
      href: string;
      question_count?: number;
    }>>(`/surveys/${surveyId}/pages?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      position: item.position,
      href: item.href,
      questionCount: item.question_count,
    }));
  }

  async getSurveyPage(surveyId: string, pageId: string): Promise<SurveyPage> {
    const response = await this.request<{
      id: string;
      title: string;
      description?: string;
      position: number;
      href: string;
      question_count?: number;
    }>(`/surveys/${surveyId}/pages/${pageId}`);

    return {
      id: response.id,
      title: response.title,
      description: response.description,
      position: response.position,
      href: response.href,
      questionCount: response.question_count,
    };
  }

  async createSurveyPage(surveyId: string, input: PageCreateInput): Promise<SurveyPage> {
    const body: Record<string, unknown> = { title: input.title };
    if (input.description) body.description = input.description;
    if (input.position !== undefined) body.position = input.position;

    const response = await this.request<{
      id: string;
      title: string;
      description?: string;
      position: number;
      href: string;
    }>(`/surveys/${surveyId}/pages`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      title: response.title,
      description: response.description,
      position: response.position,
      href: response.href,
    };
  }

  async updateSurveyPage(surveyId: string, pageId: string, input: PageUpdateInput): Promise<SurveyPage> {
    const body: Record<string, unknown> = {};
    if (input.title) body.title = input.title;
    if (input.description !== undefined) body.description = input.description;
    if (input.position !== undefined) body.position = input.position;

    const response = await this.request<{
      id: string;
      title: string;
      description?: string;
      position: number;
      href: string;
    }>(`/surveys/${surveyId}/pages/${pageId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      title: response.title,
      description: response.description,
      position: response.position,
      href: response.href,
    };
  }

  async deleteSurveyPage(surveyId: string, pageId: string): Promise<void> {
    await this.request(`/surveys/${surveyId}/pages/${pageId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Survey Questions
  // ===========================================================================

  async listSurveyQuestions(surveyId: string, pageId: string, params?: PaginationParams): Promise<PaginatedResponse<Question>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      heading: string;
      position: number;
      family: string;
      subtype: string;
      href: string;
    }>>(`/surveys/${surveyId}/pages/${pageId}/questions?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      heading: item.heading,
      position: item.position,
      family: item.family as Question['family'],
      subtype: item.subtype as Question['subtype'],
      href: item.href,
    }));
  }

  async getSurveyQuestion(surveyId: string, pageId: string, questionId: string): Promise<Question> {
    const response = await this.request<{
      id: string;
      heading: string;
      position: number;
      family: string;
      subtype: string;
      href: string;
      required?: boolean;
      visible?: boolean;
      answers?: {
        choices?: Array<{ id?: string; text: string; position?: number; weight?: number; is_na?: boolean; visible?: boolean }>;
        rows?: Array<{ id?: string; text: string; position?: number; required?: boolean; visible?: boolean }>;
        cols?: Array<{ id?: string; text: string; position?: number; visible?: boolean }>;
        other?: { id?: string; text: string; visible?: boolean; is_answer_choice?: boolean; apply_all_rows?: boolean };
      };
      validation?: { type?: string; min?: number; max?: number; sum?: number; sum_text?: string };
    }>(`/surveys/${surveyId}/pages/${pageId}/questions/${questionId}`);

    return {
      id: response.id,
      heading: response.heading,
      position: response.position,
      family: response.family as Question['family'],
      subtype: response.subtype as Question['subtype'],
      href: response.href,
      required: response.required,
      visible: response.visible,
      answers: response.answers ? {
        choices: response.answers.choices?.map((c) => ({
          id: c.id,
          text: c.text,
          position: c.position,
          weight: c.weight,
          isNa: c.is_na,
          visible: c.visible,
        })),
        rows: response.answers.rows?.map((r) => ({
          id: r.id,
          text: r.text,
          position: r.position,
          required: r.required,
          visible: r.visible,
        })),
        cols: response.answers.cols?.map((c) => ({
          id: c.id,
          text: c.text,
          position: c.position,
          visible: c.visible,
        })),
        other: response.answers.other ? {
          id: response.answers.other.id,
          text: response.answers.other.text,
          visible: response.answers.other.visible,
          isAnswerChoice: response.answers.other.is_answer_choice,
          applyAllRows: response.answers.other.apply_all_rows,
        } : undefined,
      } : undefined,
      validation: response.validation ? {
        type: response.validation.type,
        min: response.validation.min,
        max: response.validation.max,
        sum: response.validation.sum,
        sumText: response.validation.sum_text,
      } : undefined,
    };
  }

  async createSurveyQuestion(surveyId: string, pageId: string, input: QuestionCreateInput): Promise<Question> {
    const body: Record<string, unknown> = {
      heading: input.heading,
      family: input.family,
      subtype: input.subtype,
    };
    if (input.position !== undefined) body.position = input.position;
    if (input.required !== undefined) body.required = input.required;
    if (input.visible !== undefined) body.visible = input.visible;
    if (input.answers) {
      body.answers = {
        choices: input.answers.choices?.map((c) => ({
          text: c.text,
          position: c.position,
          weight: c.weight,
          is_na: c.isNa,
          visible: c.visible,
        })),
        rows: input.answers.rows?.map((r) => ({
          text: r.text,
          position: r.position,
          required: r.required,
          visible: r.visible,
        })),
        cols: input.answers.cols?.map((c) => ({
          text: c.text,
          position: c.position,
          visible: c.visible,
        })),
        other: input.answers.other ? {
          text: input.answers.other.text,
          visible: input.answers.other.visible,
          is_answer_choice: input.answers.other.isAnswerChoice,
          apply_all_rows: input.answers.other.applyAllRows,
        } : undefined,
      };
    }
    if (input.validation) {
      body.validation = {
        type: input.validation.type,
        min: input.validation.min,
        max: input.validation.max,
        sum: input.validation.sum,
        sum_text: input.validation.sumText,
      };
    }

    const response = await this.request<{
      id: string;
      heading: string;
      position: number;
      family: string;
      subtype: string;
      href: string;
    }>(`/surveys/${surveyId}/pages/${pageId}/questions`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      heading: response.heading,
      position: response.position,
      family: response.family as Question['family'],
      subtype: response.subtype as Question['subtype'],
      href: response.href,
    };
  }

  async updateSurveyQuestion(surveyId: string, pageId: string, questionId: string, input: QuestionUpdateInput): Promise<Question> {
    const body: Record<string, unknown> = {};
    if (input.heading) body.heading = input.heading;
    if (input.position !== undefined) body.position = input.position;
    if (input.required !== undefined) body.required = input.required;
    if (input.visible !== undefined) body.visible = input.visible;

    const response = await this.request<{
      id: string;
      heading: string;
      position: number;
      family: string;
      subtype: string;
      href: string;
    }>(`/surveys/${surveyId}/pages/${pageId}/questions/${questionId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      heading: response.heading,
      position: response.position,
      family: response.family as Question['family'],
      subtype: response.subtype as Question['subtype'],
      href: response.href,
    };
  }

  async deleteSurveyQuestion(surveyId: string, pageId: string, questionId: string): Promise<void> {
    await this.request(`/surveys/${surveyId}/pages/${pageId}/questions/${questionId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Responses
  // ===========================================================================

  private mapResponse(response: {
    id: string;
    survey_id?: string;
    collector_id?: string;
    recipient_id?: string;
    total_time?: number;
    custom_value?: string;
    edit_url?: string;
    analyze_url?: string;
    ip_address?: string;
    custom_variables?: Record<string, string>;
    logic_path?: Record<string, string>;
    metadata?: { contact?: { first_name?: string; last_name?: string; email?: string } };
    pages?: Array<{ id: string; questions: Array<{ id: string; variable_id?: string; answers: Array<{ choice_id?: string; row_id?: string; col_id?: string; other_id?: string; text?: string; tag_data?: Record<string, unknown> }> }> }>;
    response_status?: string;
    collection_mode?: string;
    date_created?: string;
    date_modified?: string;
    href: string;
  }): SurveyResponse {
    return {
      id: response.id,
      surveyId: response.survey_id || '',
      collectorId: response.collector_id,
      recipientId: response.recipient_id,
      totalTime: response.total_time,
      customValue: response.custom_value,
      editUrl: response.edit_url,
      analyzeUrl: response.analyze_url,
      ipAddress: response.ip_address,
      customVariables: response.custom_variables,
      logicPath: response.logic_path,
      metadata: response.metadata ? {
        contact: response.metadata.contact ? {
          firstName: response.metadata.contact.first_name,
          lastName: response.metadata.contact.last_name,
          email: response.metadata.contact.email,
        } : undefined,
      } : undefined,
      pages: response.pages?.map((p) => ({
        id: p.id,
        questions: p.questions.map((q) => ({
          id: q.id,
          variableId: q.variable_id,
          answers: q.answers.map((a) => ({
            choiceId: a.choice_id,
            rowId: a.row_id,
            colId: a.col_id,
            otherId: a.other_id,
            text: a.text,
            tagData: a.tag_data,
          })),
        })),
      })),
      responseStatus: response.response_status as SurveyResponse['responseStatus'],
      collectionMode: response.collection_mode,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      href: response.href,
    };
  }

  async listResponses(surveyId: string, params?: PaginationParams & { status?: string; startCreatedAt?: string; endCreatedAt?: string }): Promise<PaginatedResponse<SurveyResponse>> {
    const query = this.buildPaginationQuery(params);
    if (params?.status) query.set('status', params.status);
    if (params?.startCreatedAt) query.set('start_created_at', params.startCreatedAt);
    if (params?.endCreatedAt) query.set('end_created_at', params.endCreatedAt);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      href: string;
      survey_id?: string;
      date_created?: string;
      date_modified?: string;
      response_status?: string;
    }>>(`/surveys/${surveyId}/responses?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      surveyId: item.survey_id || surveyId,
      href: item.href,
      dateCreated: item.date_created,
      dateModified: item.date_modified,
      responseStatus: item.response_status as SurveyResponse['responseStatus'],
    }));
  }

  async getResponse(surveyId: string, responseId: string): Promise<SurveyResponse> {
    const response = await this.request<{
      id: string;
      survey_id?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      response_status?: string;
      total_time?: number;
      ip_address?: string;
      collector_id?: string;
      recipient_id?: string;
    }>(`/surveys/${surveyId}/responses/${responseId}`);

    return {
      id: response.id,
      surveyId: response.survey_id || surveyId,
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      responseStatus: response.response_status as SurveyResponse['responseStatus'],
      totalTime: response.total_time,
      ipAddress: response.ip_address,
      collectorId: response.collector_id,
      recipientId: response.recipient_id,
    };
  }

  async getResponseDetails(surveyId: string, responseId: string): Promise<SurveyResponse> {
    const response = await this.request<{
      id: string;
      survey_id?: string;
      collector_id?: string;
      recipient_id?: string;
      total_time?: number;
      custom_value?: string;
      edit_url?: string;
      analyze_url?: string;
      ip_address?: string;
      custom_variables?: Record<string, string>;
      logic_path?: Record<string, string>;
      metadata?: { contact?: { first_name?: string; last_name?: string; email?: string } };
      pages?: Array<{ id: string; questions: Array<{ id: string; variable_id?: string; answers: Array<{ choice_id?: string; row_id?: string; col_id?: string; other_id?: string; text?: string; tag_data?: Record<string, unknown> }> }> }>;
      response_status?: string;
      collection_mode?: string;
      date_created?: string;
      date_modified?: string;
      href: string;
    }>(`/surveys/${surveyId}/responses/${responseId}/details`);

    return this.mapResponse(response);
  }

  async getBulkResponses(surveyId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      survey_id?: string;
      collector_id?: string;
      recipient_id?: string;
      total_time?: number;
      custom_value?: string;
      edit_url?: string;
      analyze_url?: string;
      ip_address?: string;
      custom_variables?: Record<string, string>;
      logic_path?: Record<string, string>;
      metadata?: { contact?: { first_name?: string; last_name?: string; email?: string } };
      pages?: Array<{ id: string; questions: Array<{ id: string; variable_id?: string; answers: Array<{ choice_id?: string; row_id?: string; col_id?: string; other_id?: string; text?: string; tag_data?: Record<string, unknown> }> }> }>;
      response_status?: string;
      collection_mode?: string;
      date_created?: string;
      date_modified?: string;
      href: string;
    }>>(`/surveys/${surveyId}/responses/bulk?${query}`);

    return this.mapListResponse(response, (item) => this.mapResponse(item));
  }

  async createResponse(surveyId: string, input: ResponseCreateInput): Promise<SurveyResponse> {
    const body: Record<string, unknown> = {
      pages: input.pages.map((p) => ({
        id: p.id,
        questions: p.questions.map((q) => ({
          id: q.id,
          answers: q.answers.map((a) => ({
            choice_id: a.choiceId,
            row_id: a.rowId,
            col_id: a.colId,
            other_id: a.otherId,
            text: a.text,
          })),
        })),
      })),
    };
    if (input.customVariables) body.custom_variables = input.customVariables;
    if (input.customValue) body.custom_value = input.customValue;

    const response = await this.request<{
      id: string;
      survey_id?: string;
      href: string;
      date_created?: string;
    }>(`/surveys/${surveyId}/responses`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      surveyId: response.survey_id || surveyId,
      href: response.href,
      dateCreated: response.date_created,
    };
  }

  async deleteResponse(surveyId: string, responseId: string): Promise<void> {
    await this.request(`/surveys/${surveyId}/responses/${responseId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Collector Responses
  // ===========================================================================

  async listCollectorResponses(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      href: string;
      survey_id?: string;
      date_created?: string;
      date_modified?: string;
      response_status?: string;
    }>>(`/collectors/${collectorId}/responses?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      surveyId: item.survey_id || '',
      href: item.href,
      dateCreated: item.date_created,
      dateModified: item.date_modified,
      responseStatus: item.response_status as SurveyResponse['responseStatus'],
      collectorId,
    }));
  }

  async getCollectorResponse(collectorId: string, responseId: string): Promise<SurveyResponse> {
    const response = await this.request<{
      id: string;
      survey_id?: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      response_status?: string;
      total_time?: number;
      ip_address?: string;
      collector_id?: string;
      recipient_id?: string;
    }>(`/collectors/${collectorId}/responses/${responseId}`);

    return {
      id: response.id,
      surveyId: response.survey_id || '',
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      responseStatus: response.response_status as SurveyResponse['responseStatus'],
      totalTime: response.total_time,
      ipAddress: response.ip_address,
      collectorId: response.collector_id || collectorId,
      recipientId: response.recipient_id,
    };
  }

  async getCollectorBulkResponses(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<SurveyResponse>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      survey_id?: string;
      collector_id?: string;
      recipient_id?: string;
      total_time?: number;
      custom_value?: string;
      edit_url?: string;
      analyze_url?: string;
      ip_address?: string;
      custom_variables?: Record<string, string>;
      logic_path?: Record<string, string>;
      metadata?: { contact?: { first_name?: string; last_name?: string; email?: string } };
      pages?: Array<{ id: string; questions: Array<{ id: string; variable_id?: string; answers: Array<{ choice_id?: string; row_id?: string; col_id?: string; other_id?: string; text?: string; tag_data?: Record<string, unknown> }> }> }>;
      response_status?: string;
      collection_mode?: string;
      date_created?: string;
      date_modified?: string;
      href: string;
    }>>(`/collectors/${collectorId}/responses/bulk?${query}`);

    return this.mapListResponse(response, (item) => this.mapResponse(item));
  }

  async deleteCollectorResponses(collectorId: string): Promise<void> {
    await this.request(`/collectors/${collectorId}/responses`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Collectors
  // ===========================================================================

  async listCollectors(surveyId: string, params?: PaginationParams & { name?: string; type?: string }): Promise<PaginatedResponse<Collector>> {
    const query = this.buildPaginationQuery(params);
    if (params?.name) query.set('name', params.name);
    if (params?.type) query.set('type', params.type);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name?: string;
      type: string;
      status: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      url?: string;
    }>>(`/surveys/${surveyId}/collectors?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      type: item.type as Collector['type'],
      status: item.status as Collector['status'],
      href: item.href,
      dateCreated: item.date_created,
      dateModified: item.date_modified,
      url: item.url,
    }));
  }

  async getCollector(collectorId: string): Promise<Collector> {
    const response = await this.request<{
      id: string;
      name?: string;
      type: string;
      status: string;
      href: string;
      date_created?: string;
      date_modified?: string;
      url?: string;
      redirect_url?: string;
      thank_you_page?: string;
      thank_you_message?: string;
      response_limit?: number;
      response_count?: number;
      closed_page_message?: string;
      allow_multiple_responses?: boolean;
      anonymous_type?: string;
      password_enabled?: boolean;
      sender_email?: string;
      edit_response_type?: string;
    }>(`/collectors/${collectorId}`);

    return {
      id: response.id,
      name: response.name,
      type: response.type as Collector['type'],
      status: response.status as Collector['status'],
      href: response.href,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      url: response.url,
      redirectUrl: response.redirect_url,
      thankYouPage: response.thank_you_page,
      thankYouMessage: response.thank_you_message,
      responseLimit: response.response_limit,
      responseCount: response.response_count,
      closedPageMessage: response.closed_page_message,
      allowMultipleResponses: response.allow_multiple_responses,
      anonymousType: response.anonymous_type as Collector['anonymousType'],
      passwordEnabled: response.password_enabled,
      senderEmail: response.sender_email,
      editResponseType: response.edit_response_type,
    };
  }

  async createCollector(surveyId: string, input: CollectorCreateInput): Promise<Collector> {
    const body: Record<string, unknown> = { type: input.type };
    if (input.name) body.name = input.name;
    if (input.thankYouMessage) body.thank_you_message = input.thankYouMessage;
    if (input.thankYouPage) body.thank_you_page = input.thankYouPage;
    if (input.redirectUrl) body.redirect_url = input.redirectUrl;
    if (input.allowMultipleResponses !== undefined) body.allow_multiple_responses = input.allowMultipleResponses;
    if (input.anonymousType) body.anonymous_type = input.anonymousType;
    if (input.passwordEnabled !== undefined) body.password_enabled = input.passwordEnabled;
    if (input.password) body.password = input.password;
    if (input.senderEmail) body.sender_email = input.senderEmail;
    if (input.responseLimit !== undefined) body.response_limit = input.responseLimit;
    if (input.closedPageMessage) body.closed_page_message = input.closedPageMessage;
    if (input.editResponseType) body.edit_response_type = input.editResponseType;

    const response = await this.request<{
      id: string;
      name?: string;
      type: string;
      status: string;
      href: string;
      url?: string;
    }>(`/surveys/${surveyId}/collectors`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      name: response.name,
      type: response.type as Collector['type'],
      status: response.status as Collector['status'],
      href: response.href,
      url: response.url,
    };
  }

  async updateCollector(collectorId: string, input: CollectorUpdateInput): Promise<Collector> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.status) body.status = input.status;
    if (input.thankYouMessage) body.thank_you_message = input.thankYouMessage;
    if (input.thankYouPage) body.thank_you_page = input.thankYouPage;
    if (input.redirectUrl) body.redirect_url = input.redirectUrl;
    if (input.allowMultipleResponses !== undefined) body.allow_multiple_responses = input.allowMultipleResponses;
    if (input.anonymousType) body.anonymous_type = input.anonymousType;
    if (input.passwordEnabled !== undefined) body.password_enabled = input.passwordEnabled;
    if (input.password) body.password = input.password;
    if (input.senderEmail) body.sender_email = input.senderEmail;
    if (input.responseLimit !== undefined) body.response_limit = input.responseLimit;
    if (input.closedPageMessage) body.closed_page_message = input.closedPageMessage;
    if (input.editResponseType) body.edit_response_type = input.editResponseType;

    const response = await this.request<{
      id: string;
      name?: string;
      type: string;
      status: string;
      href: string;
      url?: string;
    }>(`/collectors/${collectorId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      name: response.name,
      type: response.type as Collector['type'],
      status: response.status as Collector['status'],
      href: response.href,
      url: response.url,
    };
  }

  async deleteCollector(collectorId: string): Promise<void> {
    await this.request(`/collectors/${collectorId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Collector Messages
  // ===========================================================================

  async listCollectorMessages(collectorId: string, params?: PaginationParams): Promise<PaginatedResponse<CollectorMessage>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      type: string;
      status: string;
      href: string;
    }>>(`/collectors/${collectorId}/messages?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      type: item.type as CollectorMessage['type'],
      status: item.status as CollectorMessage['status'],
      href: item.href,
    }));
  }

  async getCollectorMessage(collectorId: string, messageId: string): Promise<CollectorMessage> {
    const response = await this.request<{
      id: string;
      type: string;
      status: string;
      href: string;
      subject?: string;
      body?: string;
      body_text?: string;
      is_scheduled?: boolean;
      scheduled_date?: string;
      date_created?: string;
      recipient_status?: {
        remaining?: number;
        not_sent?: number;
        sent?: number;
        mail_status?: { bounced?: number; opted_out?: number };
      };
    }>(`/collectors/${collectorId}/messages/${messageId}`);

    return {
      id: response.id,
      type: response.type as CollectorMessage['type'],
      status: response.status as CollectorMessage['status'],
      href: response.href,
      subject: response.subject,
      body: response.body,
      bodyText: response.body_text,
      isScheduled: response.is_scheduled,
      scheduledDate: response.scheduled_date,
      dateCreated: response.date_created,
      recipientStatus: response.recipient_status ? {
        remaining: response.recipient_status.remaining,
        notSent: response.recipient_status.not_sent,
        sent: response.recipient_status.sent,
        mailStatus: response.recipient_status.mail_status ? {
          bounced: response.recipient_status.mail_status.bounced,
          optedOut: response.recipient_status.mail_status.opted_out,
        } : undefined,
      } : undefined,
    };
  }

  async createCollectorMessage(collectorId: string, input: MessageCreateInput): Promise<CollectorMessage> {
    const body: Record<string, unknown> = { type: input.type };
    if (input.subject) body.subject = input.subject;
    if (input.body) body.body = input.body;
    if (input.bodyText) body.body_text = input.bodyText;
    if (input.isScheduled !== undefined) body.is_scheduled = input.isScheduled;
    if (input.scheduledDate) body.scheduled_date = input.scheduledDate;

    const response = await this.request<{
      id: string;
      type: string;
      status: string;
      href: string;
    }>(`/collectors/${collectorId}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      type: response.type as CollectorMessage['type'],
      status: response.status as CollectorMessage['status'],
      href: response.href,
    };
  }

  async updateCollectorMessage(collectorId: string, messageId: string, input: MessageUpdateInput): Promise<CollectorMessage> {
    const body: Record<string, unknown> = {};
    if (input.subject) body.subject = input.subject;
    if (input.body) body.body = input.body;
    if (input.bodyText) body.body_text = input.bodyText;
    if (input.isScheduled !== undefined) body.is_scheduled = input.isScheduled;
    if (input.scheduledDate) body.scheduled_date = input.scheduledDate;

    const response = await this.request<{
      id: string;
      type: string;
      status: string;
      href: string;
    }>(`/collectors/${collectorId}/messages/${messageId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      type: response.type as CollectorMessage['type'],
      status: response.status as CollectorMessage['status'],
      href: response.href,
    };
  }

  async sendCollectorMessage(collectorId: string, messageId: string): Promise<CollectorMessage> {
    const response = await this.request<{
      id: string;
      type: string;
      status: string;
      href: string;
    }>(`/collectors/${collectorId}/messages/${messageId}/send`, {
      method: 'POST',
    });

    return {
      id: response.id,
      type: response.type as CollectorMessage['type'],
      status: response.status as CollectorMessage['status'],
      href: response.href,
    };
  }

  // ===========================================================================
  // Message Recipients
  // ===========================================================================

  async listMessageRecipients(collectorId: string, messageId: string, params?: PaginationParams): Promise<PaginatedResponse<MessageRecipient>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      email: string;
      first_name?: string;
      last_name?: string;
      custom_fields?: Record<string, string>;
      href: string;
      mail_status?: string;
      survey_response_status?: string;
      survey_link?: string;
    }>>(`/collectors/${collectorId}/messages/${messageId}/recipients?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      email: item.email,
      firstName: item.first_name,
      lastName: item.last_name,
      customFields: item.custom_fields,
      href: item.href,
      mailStatus: item.mail_status,
      surveyResponseStatus: item.survey_response_status,
      surveyLink: item.survey_link,
    }));
  }

  async addMessageRecipient(collectorId: string, messageId: string, input: RecipientCreateInput): Promise<MessageRecipient> {
    const body: Record<string, unknown> = { email: input.email };
    if (input.firstName) body.first_name = input.firstName;
    if (input.lastName) body.last_name = input.lastName;
    if (input.customFields) body.custom_fields = input.customFields;

    const response = await this.request<{
      id: string;
      email: string;
      first_name?: string;
      last_name?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>(`/collectors/${collectorId}/messages/${messageId}/recipients`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      email: response.email,
      firstName: response.first_name,
      lastName: response.last_name,
      customFields: response.custom_fields,
      href: response.href,
    };
  }

  async addBulkMessageRecipients(collectorId: string, messageId: string, contacts: RecipientCreateInput[]): Promise<{ succeeded: MessageRecipient[]; failed: unknown[] }> {
    const body = {
      contacts: contacts.map((c) => ({
        email: c.email,
        first_name: c.firstName,
        last_name: c.lastName,
        custom_fields: c.customFields,
      })),
    };

    const response = await this.request<{
      succeeded: Array<{
        id: string;
        email: string;
        first_name?: string;
        last_name?: string;
        custom_fields?: Record<string, string>;
        href: string;
      }>;
      failed: unknown[];
    }>(`/collectors/${collectorId}/messages/${messageId}/recipients/bulk`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      succeeded: response.succeeded.map((item) => ({
        id: item.id,
        email: item.email,
        firstName: item.first_name,
        lastName: item.last_name,
        customFields: item.custom_fields,
        href: item.href,
      })),
      failed: response.failed,
    };
  }

  // ===========================================================================
  // Contact Lists
  // ===========================================================================

  async listContactLists(params?: PaginationParams): Promise<PaginatedResponse<ContactList>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name: string;
      href: string;
    }>>(`/contact_lists?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      href: item.href,
    }));
  }

  async getContactList(contactListId: string): Promise<ContactList> {
    const response = await this.request<{
      id: string;
      name: string;
      href: string;
    }>(`/contact_lists/${contactListId}`);

    return {
      id: response.id,
      name: response.name,
      href: response.href,
    };
  }

  async createContactList(input: ContactListCreateInput): Promise<ContactList> {
    const response = await this.request<{
      id: string;
      name: string;
      href: string;
    }>('/contact_lists', {
      method: 'POST',
      body: JSON.stringify({ name: input.name }),
    });

    return {
      id: response.id,
      name: response.name,
      href: response.href,
    };
  }

  async updateContactList(contactListId: string, input: ContactListUpdateInput): Promise<ContactList> {
    const response = await this.request<{
      id: string;
      name: string;
      href: string;
    }>(`/contact_lists/${contactListId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: input.name }),
    });

    return {
      id: response.id,
      name: response.name,
      href: response.href,
    };
  }

  async deleteContactList(contactListId: string): Promise<void> {
    await this.request(`/contact_lists/${contactListId}`, { method: 'DELETE' });
  }

  async copyContactList(contactListId: string): Promise<ContactList> {
    const response = await this.request<{
      id: string;
      name: string;
      href: string;
    }>(`/contact_lists/${contactListId}/copy`, {
      method: 'POST',
    });

    return {
      id: response.id,
      name: response.name,
      href: response.href,
    };
  }

  async mergeContactLists(contactListId: string, sourceListId: string): Promise<ContactList> {
    const response = await this.request<{
      id: string;
      name: string;
      href: string;
    }>(`/contact_lists/${contactListId}/merge`, {
      method: 'POST',
      body: JSON.stringify({ list_id: sourceListId }),
    });

    return {
      id: response.id,
      name: response.name,
      href: response.href,
    };
  }

  // ===========================================================================
  // Contacts
  // ===========================================================================

  async listContacts(contactListId: string, params?: PaginationParams & { status?: string; search?: string }): Promise<PaginatedResponse<Contact>> {
    const query = this.buildPaginationQuery(params);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>>(`/contact_lists/${contactListId}/contacts?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      firstName: item.first_name,
      lastName: item.last_name,
      email: item.email,
      phoneNumber: item.phone_number,
      customFields: item.custom_fields,
      href: item.href,
    }));
  }

  async getContact(contactListId: string, contactId: string): Promise<Contact> {
    const response = await this.request<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>(`/contact_lists/${contactListId}/contacts/${contactId}`);

    return {
      id: response.id,
      firstName: response.first_name,
      lastName: response.last_name,
      email: response.email,
      phoneNumber: response.phone_number,
      customFields: response.custom_fields,
      href: response.href,
    };
  }

  async createContact(contactListId: string, input: ContactCreateInput): Promise<Contact> {
    const body: Record<string, unknown> = {};
    if (input.firstName) body.first_name = input.firstName;
    if (input.lastName) body.last_name = input.lastName;
    if (input.email) body.email = input.email;
    if (input.phoneNumber) body.phone_number = input.phoneNumber;
    if (input.customFields) body.custom_fields = input.customFields;

    const response = await this.request<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>(`/contact_lists/${contactListId}/contacts`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      firstName: response.first_name,
      lastName: response.last_name,
      email: response.email,
      phoneNumber: response.phone_number,
      customFields: response.custom_fields,
      href: response.href,
    };
  }

  async updateContact(contactListId: string, contactId: string, input: ContactUpdateInput): Promise<Contact> {
    const body: Record<string, unknown> = {};
    if (input.firstName) body.first_name = input.firstName;
    if (input.lastName) body.last_name = input.lastName;
    if (input.email) body.email = input.email;
    if (input.phoneNumber) body.phone_number = input.phoneNumber;
    if (input.customFields) body.custom_fields = input.customFields;

    const response = await this.request<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>(`/contact_lists/${contactListId}/contacts/${contactId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      firstName: response.first_name,
      lastName: response.last_name,
      email: response.email,
      phoneNumber: response.phone_number,
      customFields: response.custom_fields,
      href: response.href,
    };
  }

  async deleteContact(contactListId: string, contactId: string): Promise<void> {
    await this.request(`/contact_lists/${contactListId}/contacts/${contactId}`, { method: 'DELETE' });
  }

  async bulkCreateContacts(contactListId: string, contacts: ContactCreateInput[], updateExisting = false): Promise<{ succeeded: Contact[]; failed: unknown[] }> {
    const body = {
      contacts: contacts.map((c) => ({
        first_name: c.firstName,
        last_name: c.lastName,
        email: c.email,
        phone_number: c.phoneNumber,
        custom_fields: c.customFields,
      })),
      update_existing: updateExisting,
    };

    const response = await this.request<{
      succeeded: Array<{
        id: string;
        first_name?: string;
        last_name?: string;
        email?: string;
        phone_number?: string;
        custom_fields?: Record<string, string>;
        href: string;
      }>;
      failed: unknown[];
    }>(`/contact_lists/${contactListId}/contacts/bulk`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      succeeded: response.succeeded.map((item) => ({
        id: item.id,
        firstName: item.first_name,
        lastName: item.last_name,
        email: item.email,
        phoneNumber: item.phone_number,
        customFields: item.custom_fields,
        href: item.href,
      })),
      failed: response.failed,
    };
  }

  async getBulkContacts(contactListId: string, params?: PaginationParams): Promise<PaginatedResponse<Contact>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>>(`/contact_lists/${contactListId}/contacts/bulk?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      firstName: item.first_name,
      lastName: item.last_name,
      email: item.email,
      phoneNumber: item.phone_number,
      customFields: item.custom_fields,
      href: item.href,
    }));
  }

  // ===========================================================================
  // Global Contacts
  // ===========================================================================

  async listGlobalContacts(params?: PaginationParams): Promise<PaginatedResponse<Contact>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>>(`/contacts?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      firstName: item.first_name,
      lastName: item.last_name,
      email: item.email,
      phoneNumber: item.phone_number,
      customFields: item.custom_fields,
      href: item.href,
    }));
  }

  async createGlobalContact(input: ContactCreateInput): Promise<Contact> {
    const body: Record<string, unknown> = {};
    if (input.firstName) body.first_name = input.firstName;
    if (input.lastName) body.last_name = input.lastName;
    if (input.email) body.email = input.email;
    if (input.phoneNumber) body.phone_number = input.phoneNumber;
    if (input.customFields) body.custom_fields = input.customFields;

    const response = await this.request<{
      id: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
      custom_fields?: Record<string, string>;
      href: string;
    }>('/contacts', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      firstName: response.first_name,
      lastName: response.last_name,
      email: response.email,
      phoneNumber: response.phone_number,
      customFields: response.custom_fields,
      href: response.href,
    };
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name: string;
      event_type: string;
      object_type: string;
      object_ids: string[];
      subscription_url: string;
      href: string;
    }>>(`/webhooks?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      eventType: item.event_type as Webhook['eventType'],
      objectType: item.object_type as Webhook['objectType'],
      objectIds: item.object_ids,
      subscriptionUrl: item.subscription_url,
      href: item.href,
    }));
  }

  async getWebhook(webhookId: string): Promise<Webhook> {
    const response = await this.request<{
      id: string;
      name: string;
      event_type: string;
      object_type: string;
      object_ids: string[];
      subscription_url: string;
      href: string;
    }>(`/webhooks/${webhookId}`);

    return {
      id: response.id,
      name: response.name,
      eventType: response.event_type as Webhook['eventType'],
      objectType: response.object_type as Webhook['objectType'],
      objectIds: response.object_ids,
      subscriptionUrl: response.subscription_url,
      href: response.href,
    };
  }

  async createWebhook(input: WebhookCreateInput): Promise<Webhook> {
    const body = {
      name: input.name,
      event_type: input.eventType,
      object_type: input.objectType,
      object_ids: input.objectIds,
      subscription_url: input.subscriptionUrl,
    };

    const response = await this.request<{
      id: string;
      name: string;
      event_type: string;
      object_type: string;
      object_ids: string[];
      subscription_url: string;
      href: string;
    }>('/webhooks', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      name: response.name,
      eventType: response.event_type as Webhook['eventType'],
      objectType: response.object_type as Webhook['objectType'],
      objectIds: response.object_ids,
      subscriptionUrl: response.subscription_url,
      href: response.href,
    };
  }

  async updateWebhook(webhookId: string, input: WebhookUpdateInput): Promise<Webhook> {
    const body: Record<string, unknown> = {};
    if (input.name) body.name = input.name;
    if (input.eventType) body.event_type = input.eventType;
    if (input.objectType) body.object_type = input.objectType;
    if (input.objectIds) body.object_ids = input.objectIds;
    if (input.subscriptionUrl) body.subscription_url = input.subscriptionUrl;

    const response = await this.request<{
      id: string;
      name: string;
      event_type: string;
      object_type: string;
      object_ids: string[];
      subscription_url: string;
      href: string;
    }>(`/webhooks/${webhookId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      name: response.name,
      eventType: response.event_type as Webhook['eventType'],
      objectType: response.object_type as Webhook['objectType'],
      objectIds: response.object_ids,
      subscriptionUrl: response.subscription_url,
      href: response.href,
    };
  }

  async deleteWebhook(webhookId: string): Promise<void> {
    await this.request(`/webhooks/${webhookId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Groups (Teams)
  // ===========================================================================

  async listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name: string;
      href: string;
    }>>(`/groups?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      href: item.href,
    }));
  }

  async getGroup(groupId: string): Promise<Group> {
    const response = await this.request<{
      id: string;
      name: string;
      member_count?: number;
      max_invites?: number;
      date_created?: string;
      owner_email?: string;
      href: string;
    }>(`/groups/${groupId}`);

    return {
      id: response.id,
      name: response.name,
      memberCount: response.member_count,
      maxInvites: response.max_invites,
      dateCreated: response.date_created,
      ownerEmail: response.owner_email,
      href: response.href,
    };
  }

  async listGroupMembers(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<GroupMember>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      username: string;
      href: string;
    }>>(`/groups/${groupId}/members?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      username: item.username,
      href: item.href,
    }));
  }

  async getGroupMember(groupId: string, memberId: string): Promise<GroupMember> {
    const response = await this.request<{
      id: string;
      username: string;
      email?: string;
      role_type?: string;
      status?: string;
      user_id?: string;
      date_created?: string;
      href: string;
    }>(`/groups/${groupId}/members/${memberId}`);

    return {
      id: response.id,
      username: response.username,
      email: response.email,
      roleType: response.role_type,
      status: response.status,
      userId: response.user_id,
      dateCreated: response.date_created,
      href: response.href,
    };
  }

  // ===========================================================================
  // Survey Folders
  // ===========================================================================

  async listSurveyFolders(params?: PaginationParams): Promise<PaginatedResponse<SurveyFolder>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      title: string;
      num_surveys?: number;
      href: string;
    }>>(`/survey_folders?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      title: item.title,
      numSurveys: item.num_surveys,
      href: item.href,
    }));
  }

  async createSurveyFolder(input: FolderCreateInput): Promise<SurveyFolder> {
    const response = await this.request<{
      id: string;
      title: string;
      num_surveys?: number;
      href: string;
    }>('/survey_folders', {
      method: 'POST',
      body: JSON.stringify({ title: input.title }),
    });

    return {
      id: response.id,
      title: response.title,
      numSurveys: response.num_surveys,
      href: response.href,
    };
  }

  // ===========================================================================
  // Survey Categories & Templates
  // ===========================================================================

  async listSurveyCategories(params?: PaginationParams): Promise<PaginatedResponse<SurveyCategory>> {
    const query = this.buildPaginationQuery(params);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name: string;
      href: string;
    }>>(`/survey_categories?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      href: item.href,
    }));
  }

  async listSurveyTemplates(params?: PaginationParams & { category?: string; language?: string }): Promise<PaginatedResponse<SurveyTemplate>> {
    const query = this.buildPaginationQuery(params);
    if (params?.category) query.set('category', params.category);
    if (params?.language) query.set('language', params.language);

    const response = await this.request<SurveyMonkeyListResponse<{
      id: string;
      name: string;
      title?: string;
      description?: string;
      category?: string;
      href: string;
      preview_link?: string;
      date_created?: string;
      date_modified?: string;
      question_count?: number;
      page_count?: number;
      language?: string;
      available_languages?: string[];
    }>>(`/survey_templates?${query}`);

    return this.mapListResponse(response, (item) => ({
      id: item.id,
      name: item.name,
      title: item.title,
      description: item.description,
      category: item.category,
      href: item.href,
      previewLink: item.preview_link,
      dateCreated: item.date_created,
      dateModified: item.date_modified,
      questionCount: item.question_count,
      pageCount: item.page_count,
      language: item.language,
      availableLanguages: item.available_languages,
    }));
  }

  async getSurveyTemplate(templateId: string, language?: string): Promise<SurveyTemplate> {
    const query = new URLSearchParams();
    if (language) query.set('language', language);
    const queryStr = query.toString();
    const url = `/survey_templates/${templateId}${queryStr ? `?${queryStr}` : ''}`;

    const response = await this.request<{
      id: string;
      name: string;
      title?: string;
      description?: string;
      category?: string;
      href: string;
      preview_link?: string;
      date_created?: string;
      date_modified?: string;
      question_count?: number;
      page_count?: number;
      language?: string;
      available_languages?: string[];
    }>(url);

    return {
      id: response.id,
      name: response.name,
      title: response.title,
      description: response.description,
      category: response.category,
      href: response.href,
      previewLink: response.preview_link,
      dateCreated: response.date_created,
      dateModified: response.date_modified,
      questionCount: response.question_count,
      pageCount: response.page_count,
      language: response.language,
      availableLanguages: response.available_languages,
    };
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a SurveyMonkey client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createSurveyMonkeyClient(credentials: TenantCredentials): SurveyMonkeyClient {
  return new SurveyMonkeyClientImpl(credentials);
}
