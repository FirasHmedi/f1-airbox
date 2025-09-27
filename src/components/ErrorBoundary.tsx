import React, { ReactNode, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { logEvent, recordError } from '../utils/crashlytics';

// Declare global for React Native
declare const global: any;

interface Props {
  children: ReactNode;
}

interface ErrorState {
  hasError: boolean;
  error?: Error;
}

const ErrorBoundary: React.FC<Props> = ({ children }) => {
  const [errorState, setErrorState] = useState<ErrorState>({ hasError: false });

  // Use the error handler hook
  useErrorHandler();

  useEffect(() => {
    // Set up global error handling for React Native
    const originalHandler = global.ErrorUtils?.getGlobalHandler();

    global.ErrorUtils?.setGlobalHandler((error: Error, isFatal: boolean) => {
      setErrorState({ hasError: true, error });

      // Log to Crashlytics
      recordError(error);
      logEvent(`ErrorBoundary: ${error.message} (Fatal: ${isFatal})`);

      console.error('ErrorBoundary caught an error:', error);

      // Call original handler
      if (originalHandler) {
        originalHandler(error, isFatal);
      }
    });

    return () => {
      // Restore original handler
      if (originalHandler) {
        global.ErrorUtils?.setGlobalHandler(originalHandler);
      }
    };
  }, []);

  if (errorState.hasError) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          The app encountered an unexpected error. Please restart the app.
        </Text>
        {__DEV__ && errorState.error && (
          <Text style={styles.errorDetails}>{errorState.error.message}</Text>
        )}
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorDetails: {
    fontSize: 12,
    color: '#FF6B6B',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});

export default ErrorBoundary;
