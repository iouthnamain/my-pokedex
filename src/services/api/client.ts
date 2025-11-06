import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

export const api = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
  timeout: 15000,
});

export type NamedAPIResource = { name: string; url: string };

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Request cancellation tokens map
const cancelTokens = new Map<string, AbortController>();

/**
 * Creates a cancel token for a request and stores it
 */
function createCancelToken(requestId: string): AbortSignal {
  // Cancel previous request with same ID if exists
  const existing = cancelTokens.get(requestId);
  if (existing) {
    existing.abort();
  }
  
  const controller = new AbortController();
  cancelTokens.set(requestId, controller);
  return controller.signal;
}

/**
 * Removes cancel token after request completes
 */
function removeCancelToken(requestId: string): void {
  cancelTokens.delete(requestId);
}

/**
 * Gets request ID from URL and method
 */
function getRequestId(method: string | undefined, url: string | undefined): string {
  return `${method || 'GET'}-${url || ''}`;
}

/**
 * Checks if error is retryable
 */
function isRetryableError(error: AxiosError): boolean {
  if (!error.response) {
    // Network errors or timeouts are retryable
    return true;
  }
  
  // Retry on 5xx errors and 429 (rate limit)
  const status = error.response.status;
  return status >= 500 || status === 429;
}

/**
 * Delays execution for specified milliseconds
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retries a request with exponential backoff
 */
async function retryRequest<T>(
  requestFn: () => Promise<T>,
  retriesLeft: number = MAX_RETRIES
): Promise<T> {
  try {
    return await requestFn();
  } catch (error) {
    const axiosError = error as AxiosError;
    
    // Don't retry if:
    // - No retries left
    // - Error is not retryable
    // - Request was cancelled
    // - Error is a timeout (handled separately)
    if (
      retriesLeft <= 0 ||
      !isRetryableError(axiosError) ||
      axiosError.code === 'ERR_CANCELED' ||
      axiosError.code === 'ECONNABORTED'
    ) {
      throw error;
    }
    
    // Calculate delay with exponential backoff
    const delayMs = RETRY_DELAY * (MAX_RETRIES - retriesLeft + 1);
    await delay(delayMs);
    
    // Retry the request
    return retryRequest(requestFn, retriesLeft - 1);
  }
}

// Request interceptor - add cancel token support
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Generate request ID from method and URL
    const requestId = getRequestId(config.method, config.url);
    const signal = createCancelToken(requestId);
    
    // Attach signal to config
    config.signal = signal;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - cleanup and retry logic
api.interceptors.response.use(
  (response) => {
    // Cleanup cancel token on success
    const requestId = getRequestId(response.config.method, response.config.url);
    if (requestId) {
      removeCancelToken(requestId);
    }
    return response;
  },
  async (error: AxiosError) => {
    const requestId = error.config 
      ? getRequestId(error.config.method, error.config.url)
      : null;
    
    // Cleanup cancel token
    if (requestId) {
      removeCancelToken(requestId);
    }
    
    // Enhance error messages
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      error.message = 'Request timeout. Please check your connection and try again.';
    } else if (error.code === 'ERR_NETWORK' || !error.response) {
      error.message = 'Network error. Please check your internet connection.';
    } else if (error.response?.status === 429) {
      error.message = 'Too many requests. Please wait a moment and try again.';
    }
    
    // Retry logic is handled at the request level
    return Promise.reject(error);
  }
);

/**
 * Wraps an API call with retry logic
 */
export async function apiCallWithRetry<T>(
  requestFn: () => Promise<T>
): Promise<T> {
  return retryRequest(requestFn);
}

/**
 * Cancels a specific request by ID
 */
export function cancelRequest(requestId: string): void {
  const controller = cancelTokens.get(requestId);
  if (controller) {
    controller.abort();
    removeCancelToken(requestId);
  }
}

/**
 * Cancels all pending requests
 */
export function cancelAllRequests(): void {
  cancelTokens.forEach((controller) => {
    controller.abort();
  });
  cancelTokens.clear();
}


