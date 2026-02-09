export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const devMessage = `FirestoreError: Missing or insufficient permissions: The following request was denied by Firestore Security Rules:\n${JSON.stringify(
      context,
      null,
      2
    )}`;
    const prodMessage = 'You do not have permission to perform this action.';
    
    super(process.env.NODE_ENV === 'development' ? devMessage : prodMessage);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }

  toContextObject() {
    return this.context;
  }
}
