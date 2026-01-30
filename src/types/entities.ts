/**
 * SurveyMonkey Entity Types
 *
 * Type definitions for SurveyMonkey API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  page?: number;
  perPage?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
  total?: number;
  hasMore: boolean;
  page?: number;
  perPage?: number;
}

// =============================================================================
// Survey
// =============================================================================

export interface Survey {
  id: string;
  title: string;
  nickname?: string;
  href: string;
  dateCreated?: string;
  dateModified?: string;
  language?: string;
  questionCount?: number;
  pageCount?: number;
  responseCount?: number;
  folderId?: string;
  previewUrl?: string;
  editUrl?: string;
  collectUrl?: string;
  analyzeUrl?: string;
  summaryUrl?: string;
}

export interface SurveyDetails extends Survey {
  pages: SurveyPage[];
  customVariables?: Record<string, string>;
}

export interface SurveyCreateInput {
  title: string;
  nickname?: string;
  language?: string;
  folderId?: string;
  fromTemplateId?: string;
  fromSurveyId?: string;
}

export interface SurveyUpdateInput {
  title?: string;
  nickname?: string;
  language?: string;
  folderId?: string;
}

// =============================================================================
// Survey Page
// =============================================================================

export interface SurveyPage {
  id: string;
  title: string;
  description?: string;
  position: number;
  href: string;
  questionCount?: number;
  questions?: Question[];
}

export interface PageCreateInput {
  title: string;
  description?: string;
  position?: number;
}

export interface PageUpdateInput {
  title?: string;
  description?: string;
  position?: number;
}

// =============================================================================
// Question
// =============================================================================

export type QuestionFamily =
  | 'single_choice'
  | 'multiple_choice'
  | 'matrix'
  | 'open_ended'
  | 'demographic'
  | 'datetime'
  | 'presentation';

export type QuestionSubtype =
  | 'vertical'
  | 'horiz'
  | 'menu'
  | 'single'
  | 'rating'
  | 'ranking'
  | 'multi'
  | 'numerical'
  | 'essay'
  | 'international'
  | 'us'
  | 'both'
  | 'date_only'
  | 'time_only'
  | 'descriptive_text'
  | 'image';

export interface Question {
  id: string;
  heading: string;
  position: number;
  family: QuestionFamily;
  subtype: QuestionSubtype;
  href: string;
  required?: boolean;
  visible?: boolean;
  answers?: QuestionAnswers;
  validation?: QuestionValidation;
}

export interface QuestionAnswers {
  choices?: AnswerChoice[];
  rows?: AnswerRow[];
  cols?: AnswerCol[];
  other?: AnswerOther;
}

export interface AnswerChoice {
  id?: string;
  text: string;
  position?: number;
  weight?: number;
  isNa?: boolean;
  visible?: boolean;
}

export interface AnswerRow {
  id?: string;
  text: string;
  position?: number;
  required?: boolean;
  visible?: boolean;
}

export interface AnswerCol {
  id?: string;
  text: string;
  position?: number;
  visible?: boolean;
}

export interface AnswerOther {
  id?: string;
  text: string;
  visible?: boolean;
  isAnswerChoice?: boolean;
  applyAllRows?: boolean;
}

export interface QuestionValidation {
  type?: string;
  min?: number;
  max?: number;
  sum?: number;
  sumText?: string;
}

export interface QuestionCreateInput {
  heading: string;
  family: QuestionFamily;
  subtype: QuestionSubtype;
  position?: number;
  required?: boolean;
  visible?: boolean;
  answers?: QuestionAnswers;
  validation?: QuestionValidation;
}

export interface QuestionUpdateInput {
  heading?: string;
  position?: number;
  required?: boolean;
  visible?: boolean;
  answers?: QuestionAnswers;
  validation?: QuestionValidation;
}

// =============================================================================
// Response
// =============================================================================

export type ResponseStatus = 'completed' | 'partial' | 'overquota' | 'disqualified';

export interface SurveyResponse {
  id: string;
  surveyId: string;
  collectorId?: string;
  recipientId?: string;
  totalTime?: number;
  customValue?: string;
  editUrl?: string;
  analyzeUrl?: string;
  ipAddress?: string;
  customVariables?: Record<string, string>;
  logicPath?: Record<string, string>;
  metadata?: ResponseMetadata;
  pages?: ResponsePage[];
  responseStatus?: ResponseStatus;
  collectionMode?: string;
  dateCreated?: string;
  dateModified?: string;
  href: string;
}

export interface ResponseMetadata {
  contact?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

export interface ResponsePage {
  id: string;
  questions: ResponseQuestion[];
}

export interface ResponseQuestion {
  id: string;
  variableId?: string;
  answers: ResponseAnswer[];
}

export interface ResponseAnswer {
  choiceId?: string;
  rowId?: string;
  colId?: string;
  otherId?: string;
  text?: string;
  tagData?: Record<string, unknown>;
}

export interface ResponseCreateInput {
  customVariables?: Record<string, string>;
  customValue?: string;
  pages: ResponsePageInput[];
}

export interface ResponsePageInput {
  id: string;
  questions: ResponseQuestionInput[];
}

export interface ResponseQuestionInput {
  id: string;
  answers: ResponseAnswerInput[];
}

export interface ResponseAnswerInput {
  choiceId?: string;
  rowId?: string;
  colId?: string;
  otherId?: string;
  text?: string;
}

// =============================================================================
// Collector
// =============================================================================

export type CollectorType = 'weblink' | 'email' | 'sms' | 'popup';
export type CollectorStatus = 'open' | 'closed' | 'new';

export interface Collector {
  id: string;
  name?: string;
  type: CollectorType;
  status: CollectorStatus;
  href: string;
  dateCreated?: string;
  dateModified?: string;
  url?: string;
  redirectUrl?: string;
  thankYouPage?: string;
  thankYouMessage?: string;
  responseLimit?: number;
  responseCount?: number;
  closedPageMessage?: string;
  allowMultipleResponses?: boolean;
  anonymousType?: 'not_anonymous' | 'partially_anonymous' | 'fully_anonymous';
  passwordEnabled?: boolean;
  senderEmail?: string;
  editResponseType?: string;
}

export interface CollectorCreateInput {
  type: CollectorType;
  name?: string;
  thankYouMessage?: string;
  thankYouPage?: string;
  redirectUrl?: string;
  allowMultipleResponses?: boolean;
  anonymousType?: 'not_anonymous' | 'partially_anonymous' | 'fully_anonymous';
  passwordEnabled?: boolean;
  password?: string;
  senderEmail?: string;
  responseLimit?: number;
  closedPageMessage?: string;
  editResponseType?: string;
}

export interface CollectorUpdateInput {
  name?: string;
  status?: CollectorStatus;
  thankYouMessage?: string;
  thankYouPage?: string;
  redirectUrl?: string;
  allowMultipleResponses?: boolean;
  anonymousType?: 'not_anonymous' | 'partially_anonymous' | 'fully_anonymous';
  passwordEnabled?: boolean;
  password?: string;
  senderEmail?: string;
  responseLimit?: number;
  closedPageMessage?: string;
  editResponseType?: string;
}

// =============================================================================
// Collector Messages
// =============================================================================

export type MessageType = 'invite' | 'reminder' | 'thank_you';
export type MessageStatus = 'not_sent' | 'sent' | 'sending' | 'processing';

export interface CollectorMessage {
  id: string;
  type: MessageType;
  status: MessageStatus;
  href: string;
  subject?: string;
  body?: string;
  bodyText?: string;
  isScheduled?: boolean;
  scheduledDate?: string;
  dateCreated?: string;
  recipientStatus?: {
    remaining?: number;
    notSent?: number;
    sent?: number;
    mailStatus?: {
      bounced?: number;
      optedOut?: number;
    };
  };
}

export interface MessageCreateInput {
  type: MessageType;
  subject?: string;
  body?: string;
  bodyText?: string;
  isScheduled?: boolean;
  scheduledDate?: string;
}

export interface MessageUpdateInput {
  subject?: string;
  body?: string;
  bodyText?: string;
  isScheduled?: boolean;
  scheduledDate?: string;
}

// =============================================================================
// Message Recipients
// =============================================================================

export interface MessageRecipient {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  customFields?: Record<string, string>;
  href: string;
  mailStatus?: string;
  surveyResponseStatus?: string;
  surveyLink?: string;
}

export interface RecipientCreateInput {
  email: string;
  firstName?: string;
  lastName?: string;
  customFields?: Record<string, string>;
}

// =============================================================================
// Contact List
// =============================================================================

export interface ContactList {
  id: string;
  name: string;
  href: string;
}

export interface ContactListCreateInput {
  name: string;
}

export interface ContactListUpdateInput {
  name?: string;
}

// =============================================================================
// Contact
// =============================================================================

export interface Contact {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  customFields?: Record<string, string>;
  href: string;
}

export interface ContactCreateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  customFields?: Record<string, string>;
}

export interface ContactUpdateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  customFields?: Record<string, string>;
}

// =============================================================================
// Webhook
// =============================================================================

export type WebhookEventType =
  | 'response_completed'
  | 'response_updated'
  | 'response_disqualified'
  | 'response_created'
  | 'response_deleted'
  | 'response_overquota'
  | 'collector_created'
  | 'collector_updated'
  | 'collector_deleted'
  | 'survey_created'
  | 'survey_updated'
  | 'survey_deleted';

export type WebhookObjectType = 'survey' | 'collector';

export interface Webhook {
  id: string;
  name: string;
  eventType: WebhookEventType;
  objectType: WebhookObjectType;
  objectIds: string[];
  subscriptionUrl: string;
  href: string;
}

export interface WebhookCreateInput {
  name: string;
  eventType: WebhookEventType;
  objectType: WebhookObjectType;
  objectIds: string[];
  subscriptionUrl: string;
}

export interface WebhookUpdateInput {
  name?: string;
  eventType?: WebhookEventType;
  objectType?: WebhookObjectType;
  objectIds?: string[];
  subscriptionUrl?: string;
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  language?: string;
  accountType?: string;
  dateCreated?: string;
  dateLastLogin?: string;
  href: string;
}

// =============================================================================
// Group (Team)
// =============================================================================

export interface Group {
  id: string;
  name: string;
  memberCount?: number;
  maxInvites?: number;
  dateCreated?: string;
  ownerEmail?: string;
  href: string;
}

export interface GroupMember {
  id: string;
  username: string;
  email?: string;
  roleType?: string;
  status?: string;
  userId?: string;
  dateCreated?: string;
  href: string;
}

// =============================================================================
// Survey Folder
// =============================================================================

export interface SurveyFolder {
  id: string;
  title: string;
  numSurveys?: number;
  href: string;
}

export interface FolderCreateInput {
  title: string;
}

// =============================================================================
// Survey Category & Template
// =============================================================================

export interface SurveyCategory {
  id: string;
  name: string;
  href: string;
}

export interface SurveyTemplate {
  id: string;
  name: string;
  title?: string;
  description?: string;
  category?: string;
  href: string;
  previewLink?: string;
  dateCreated?: string;
  dateModified?: string;
  questionCount?: number;
  pageCount?: number;
  language?: string;
  availableLanguages?: string[];
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
