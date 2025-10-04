# Subscription Widget Updater

This utility provides a dedicated function for updating Android widgets when subscription status changes.

## Usage

### Basic Usage

```typescript
import { updateWidgetsOnSubscriptionChange } from '../utils/subscriptionWidgetUpdater';

// When user activates Pro subscription
await updateWidgetsOnSubscriptionChange(true, 'purchase');

// When user deactivates Pro subscription
await updateWidgetsOnSubscriptionChange(false, 'clear');
```

### Convenience Functions

```typescript
import {
  updateWidgetsForProActivation,
  updateWidgetsForProDeactivation,
  forceUpdateAllWidgets,
} from '../utils/subscriptionWidgetUpdater';

// Simple wrapper functions
await updateWidgetsForProActivation();
await updateWidgetsForProDeactivation();

// Force update all widgets (useful for debugging)
await forceUpdateAllWidgets();
```

## Features

- ✅ **Synchronous SharedPreferences**: Uses `commit()` instead of `apply()` for immediate persistence
- ✅ **Verification**: Checks that subscription status was properly synced
- ✅ **Retry Logic**: Automatically retries if synchronization fails
- ✅ **Multiple Update Methods**: Uses various Android widget update mechanisms
- ✅ **Staggered Updates**: Schedules multiple delayed updates to ensure reliability
- ✅ **Comprehensive Logging**: Detailed logs for debugging
- ✅ **Error Handling**: Proper error handling and reporting

## Integration

The function is already integrated into the IAP Context for:

- Purchase completion
- Purchase restoration
- Subscription clearing

You can also use it from any other part of your app when subscription status changes.
