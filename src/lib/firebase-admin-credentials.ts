// src/lib/firebase-admin-credentials.ts

// This file securely stores the service account credentials for server-side use.
// It is not exposed to the client.

// IMPORTANT: Replace the placeholder values below with your actual
// Firebase service account credentials.

export const serviceAccount = {
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "your-private-key-id",
  // IMPORTANT: This is NOT the full key. It is only the long single-line
  // content from *between* the "-----BEGIN..." and "-----END..." lines.
  "private_key_content": "YOUR_PRIVATE_KEY_CONTENT_HERE",
  "client_email": "your-client-email@your-project-id.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-client-email.iam.gserviceaccount.com"
};
