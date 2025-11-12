import React, { createContext, useCallback, useContext, useState } from 'react';

type UIContextType = {
  isLoading: boolean;
  lastError: string | null;
  setLoading: (isLoading: boolean) => void;
  setLastError: (error: string | null) => void;
};

const UIContext = createContext<UIContextType | undefined>(undefined);

/**
 * UIProvider manages global UI state such as loading indicators and error messages.
 * Provides a centralized way to control loading states and display errors across the app.
 *
 * @param children - React children components
 */
export function UIProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const handleSetLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  /**
   * Sets the last error message. Accepts null/undefined to clear errors.
   * @param error - Error message string, or null/undefined to clear
   */
  const handleSetLastError = useCallback((error: string | null | undefined) => {
    setLastError(error ?? null);
  }, []);

  return (
    <UIContext.Provider
      value={{
        isLoading,
        lastError,
        setLoading: handleSetLoading,
        setLastError: handleSetLastError,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

/**
 * Hook to access the UI context.
 * Must be used within a UIProvider.
 *
 * @returns The UIContextType with isLoading, lastError, and their setters
 * @throws Error if used outside of UIProvider
 */
export function useUI() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
