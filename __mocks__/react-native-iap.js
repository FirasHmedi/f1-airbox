// Mock React Native IAP for Jest testing
export const initConnection = jest.fn(() => Promise.resolve(true));
export const getAvailablePurchases = jest.fn(() => Promise.resolve([]));
export const requestPurchase = jest.fn(() => Promise.resolve([]));
export const finishTransaction = jest.fn(() => Promise.resolve());
export const getProducts = jest.fn(() => Promise.resolve([]));
export const getSubscriptions = jest.fn(() => Promise.resolve([]));
export const requestSubscription = jest.fn(() => Promise.resolve([]));
export const clearTransactionIOS = jest.fn(() => Promise.resolve());
export const clearProductsIOS = jest.fn(() => Promise.resolve());
export const validateReceiptIos = jest.fn(() => Promise.resolve({}));
export const validateReceiptAndroid = jest.fn(() => Promise.resolve({}));
export const getPurchaseHistory = jest.fn(() => Promise.resolve([]));
export const getPurchaseHistoryAndroid = jest.fn(() => Promise.resolve([]));
export const acknowledgePurchaseAndroid = jest.fn(() => Promise.resolve());
export const consumePurchaseAndroid = jest.fn(() => Promise.resolve());
export const consumeAllItemsAndroid = jest.fn(() => Promise.resolve());
export const endConnection = jest.fn(() => Promise.resolve());
export const flushFailedPurchasesCachedAsPendingAndroid = jest.fn(() =>
  Promise.resolve()
);
export const getPendingPurchasesIOS = jest.fn(() => Promise.resolve([]));
export const getAvailablePurchasesIOS = jest.fn(() => Promise.resolve([]));

// Mock constants
export const PACKAGE_TYPE = {
  SUBSCRIPTION: 'subscription',
  INAPP: 'inapp',
};

export const PURCHASE_STATE = {
  UNSPECIFIED_STATE: 0,
  PURCHASED: 1,
  PENDING: 2,
};

export const PURCHASE_TYPE = {
  INAPP: 'inapp',
  SUBS: 'subs',
};

export const PROMOTED_PRODUCT = {
  PROMOTED_PRODUCT: 'promoted_product',
};

export const PURCHASE_ERROR = {
  USER_CANCELED: 'user_canceled',
  ITEM_UNAVAILABLE: 'item_unavailable',
  NETWORK_ERROR: 'network_error',
  SERVICE_ERROR: 'service_error',
  ITEM_ALREADY_OWNED: 'item_already_owned',
  ITEM_NOT_OWNED: 'item_not_owned',
  CLOUD_SERVICE: 'cloud_service',
  PRIVACY_UNACKNOWLEDGED: 'privacy_unacknowledged',
  UNAUTHORIZED_REQUEST: 'unauthorized_request',
  INVALID_IDENTIFIER: 'invalid_identifier',
  MISSING_TOKEN: 'missing_token',
  INVALID_OFFER_TOKEN: 'invalid_offer_token',
  INVALID_OFFER_IDENTIFIER: 'invalid_offer_identifier',
  OVERLAPPING_OFFERS: 'overlapping_offers',
  INELIGIBLE_FOR_OFFER: 'ineligible_for_offer',
  INVALID_OFFER: 'invalid_offer',
  MISSING_OFFER_IDENTIFIER: 'missing_offer_identifier',
  INVALID_DEVELOPER_PAYLOAD: 'invalid_developer_payload',
  INVALID_OFFER_TYPE: 'invalid_offer_type',
  PRODUCT_ALREADY_OWNED: 'product_already_owned',
  PRODUCT_NOT_OWNED: 'product_not_owned',
  SUBSCRIPTION_ALREADY_OWNED: 'subscription_already_owned',
  SUBSCRIPTION_NOT_OWNED: 'subscription_not_owned',
  EXPIRED_OFFER: 'expired_offer',
};

// Default export
export default {
  initConnection,
  getAvailablePurchases,
  requestPurchase,
  finishTransaction,
  getProducts,
  getSubscriptions,
  requestSubscription,
  clearTransactionIOS,
  clearProductsIOS,
  validateReceiptIos,
  validateReceiptAndroid,
  getPurchaseHistory,
  getPurchaseHistoryAndroid,
  acknowledgePurchaseAndroid,
  consumePurchaseAndroid,
  consumeAllItemsAndroid,
  endConnection,
  flushFailedPurchasesCachedAsPendingAndroid,
  getPendingPurchasesIOS,
  getAvailablePurchasesIOS,
  PACKAGE_TYPE,
  PURCHASE_STATE,
  PURCHASE_TYPE,
  PROMOTED_PRODUCT,
  PURCHASE_ERROR,
};
