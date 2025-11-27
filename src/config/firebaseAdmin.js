// Comentarios en espanol, codigo en ingles
const admin = require('firebase-admin');

// Inicializa Firebase Admin usando variables de entorno.
// Prioridad:
// 1) FIREBASE_SERVICE_ACCOUNT_KEY (JSON stringificado)
// 2) FIREBASE_SERVICE_ACCOUNT_PATH (ruta a archivo .json)
// 3) Credenciales por defecto del entorno (ADC)
const initFirebaseAdmin = () => {
  if (admin.apps.length) return admin.app();

  const projectIdEnv = process.env.FIREBASE_PROJECT_ID;
  let credential;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    credential = admin.credential.cert({
      projectId: parsed.project_id || projectIdEnv,
      clientEmail: parsed.client_email || process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: parsed.private_key?.replace(/\\n/g, '\n'),
    });
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const sa = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
    credential = admin.credential.cert({
      projectId: sa.project_id || projectIdEnv,
      clientEmail: sa.client_email,
      privateKey: sa.private_key?.replace(/\\n/g, '\n'),
    });
  } else {
    credential = admin.credential.applicationDefault();
    if (!projectIdEnv) {
      throw new Error(
        'FIREBASE_PROJECT_ID is required when using applicationDefault credentials. Set FIREBASE_SERVICE_ACCOUNT_KEY or FIREBASE_SERVICE_ACCOUNT_PATH for local/dev.',
      );
    }
  }

  return admin.initializeApp({ credential, projectId: projectIdEnv });
};

const app = initFirebaseAdmin();
const auth = admin.auth(app);

module.exports = { admin, auth };
