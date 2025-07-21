// src/lib/firebase-admin-credentials.ts

// IMPORTANT: This file is now a placeholder. The service account credentials
// are read from the FIREBASE_SERVICE_ACCOUNT_BASE64 environment variable
// in the API route for security and to prevent parsing errors during deployment.

// You should still replace this with your actual service account JSON for
// reference or for use in other server-side scripts if needed, but the
// primary notification API will not use this file directly anymore.
export const serviceAccount = {
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "your-private-key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-client-email.iam.gserviceaccount.com"
};
