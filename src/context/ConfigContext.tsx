/**
 * ConfigContext
 * Provides quiz application configuration to all components
 * Configuration includes: institution info, courses, branding, features, etc.
 */

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { QuizConfig } from '../types/config';
import { DEFAULT_QUIZ_CONFIG } from '../types/config';

interface ConfigContextType {
  config: QuizConfig | null;
  isLoading: boolean;
  error: Error | null;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export { ConfigContext };

export function ConfigProvider({ children, initialConfig }: { children: ReactNode; initialConfig?: QuizConfig }) {
  const [config, setConfig] = useState<QuizConfig | null>(initialConfig || null);
  const [isLoading, setIsLoading] = useState(!initialConfig);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (initialConfig) return; // Already provided

    async function loadConfig() {
      try {
        setIsLoading(true);
        // Try to load from /quiz-config.json (provided by website)
        const response = await fetch('/quiz-config.json');
        
        if (!response.ok) {
          throw new Error(`Failed to load config: ${response.statusText}`);
        }
        
        const loadedConfig: QuizConfig = await response.json();
        setConfig(loadedConfig);
        setError(null);
      } catch (err) {
        console.warn('Failed to load config, using default:', err);
        setConfig(DEFAULT_QUIZ_CONFIG);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsLoading(false);
      }
    }

    loadConfig();
  }, [initialConfig]);

  return (
    <ConfigContext.Provider value={{ config, isLoading, error }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useQuizConfig(): QuizConfig {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useQuizConfig must be used within ConfigProvider');
  }
  if (!context.config) {
    throw new Error('Configuration not yet loaded');
  }
  return context.config;
}

export function useQuizConfigAsync(): ConfigContextType {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useQuizConfigAsync must be used within ConfigProvider');
  }
  return context;
}
