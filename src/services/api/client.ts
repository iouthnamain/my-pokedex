import axios, { AxiosError } from 'axios';

export const api = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
  timeout: 15000,
});

export type NamedAPIResource = { name: string; url: string };

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

/**
 * Checks if error is retryable
 */
function isRetryableError(error: AxiosError): boolean {
  if (!error.response) {
    return true; // Network errors or timeouts
  }
  const status = error.response.status;
  return status >= 500 || status === 429;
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
    
    if (
      retriesLeft <= 0 ||
      !isRetryableError(axiosError) ||
      axiosError.code === 'ERR_CANCELED' ||
      axiosError.code === 'ECONNABORTED'
    ) {
      throw error;
    }
    
    const delayMs = RETRY_DELAY * (MAX_RETRIES - retriesLeft + 1);
    await new Promise(resolve => setTimeout(resolve, delayMs));
    
    return retryRequest(requestFn, retriesLeft - 1);
  }
}

// Response interceptor - enhance error messages
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      error.message = 'Request timeout. Please check your connection and try again.';
    } else if (error.code === 'ERR_NETWORK' || !error.response) {
      error.message = 'Network error. Please check your internet connection.';
    } else if (error.response?.status === 429) {
      error.message = 'Too many requests. Please wait a moment and try again.';
    }
    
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


