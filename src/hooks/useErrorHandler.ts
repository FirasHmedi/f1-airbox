import { useEffect } from 'react';
import { logEvent, recordError } from '../utils/crashlytics';

// Declare global for React Native
declare const global: any;

export const useErrorHandler = () => {
  useEffect(() => {
    const originalConsoleError = console.error;

    // Override console.error to catch errors
    console.error = (...args) => {
      originalConsoleError(...args);

      // Check if it's an error object
      const errorArgs = args.filter(arg => arg instanceof Error);
      if (errorArgs.length > 0) {
        errorArgs.forEach(error => {
          recordError(error);
          logEvent(`Console Error: ${error.message}`);
        });
      }
    };

    // Handle unhandled promise rejections
    // const _handleUnhandledRejection = (event: any) => {
    //   const error =
    //     event.reason instanceof Error
    //       ? event.reason
    //       : new Error(String(event.reason));

    //   recordError(error);
    //   logEvent(`Unhandled Promise Rejection: ${error.message}`);

    //   console.error('Unhandled promise rejection:', event.reason);
    // };

    // Add global error handler for React Native
    if (global.ErrorUtils) {
      const originalGlobalHandler = global.ErrorUtils.getGlobalHandler();
      global.ErrorUtils.setGlobalHandler((error: Error, isFatal: boolean) => {
        recordError(error);
        logEvent(`Global Error (Fatal: ${isFatal}): ${error.message}`);

        // Call original handler
        if (originalGlobalHandler) {
          originalGlobalHandler(error, isFatal);
        }
      });
    }

    return () => {
      // Restore original console.error
      console.error = originalConsoleError;
    };
  }, []);
};
