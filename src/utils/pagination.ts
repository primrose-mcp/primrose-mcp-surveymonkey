/**
 * Pagination Utilities
 *
 * Helpers for handling pagination for SurveyMonkey API.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 */
export const PAGINATION_DEFAULTS = {
  perPage: 50,
  maxPerPage: 100,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxPerPage = PAGINATION_DEFAULTS.maxPerPage
): Required<Pick<PaginationParams, 'perPage'>> & Omit<PaginationParams, 'perPage'> {
  return {
    perPage: Math.min(params?.perPage || PAGINATION_DEFAULTS.perPage, maxPerPage),
    page: params?.page || 1,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    items: [],
    count: 0,
    hasMore: false,
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  items: T[],
  options: {
    total?: number;
    hasMore?: boolean;
    page?: number;
    perPage?: number;
  } = {}
): PaginatedResponse<T> {
  return {
    items,
    count: items.length,
    total: options.total,
    hasMore: options.hasMore ?? false,
    page: options.page,
    perPage: options.perPage,
  };
}

/**
 * Calculate if there are more pages based on page pagination
 */
export function hasMorePages(page: number, perPage: number, total: number): boolean {
  return page * perPage < total;
}

/**
 * Calculate next page number
 */
export function getNextPage(
  currentPage: number,
  perPage: number,
  total: number
): number | undefined {
  const hasMore = hasMorePages(currentPage, perPage, total);
  return hasMore ? currentPage + 1 : undefined;
}
