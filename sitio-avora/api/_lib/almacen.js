// Dónde se guardan los leads: Firestore (+ Storage para fotos) si hay credenciales;
// en desarrollo local sin credenciales, en la carpeta .leads-dev/ (ignorada por git).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

let app;
async function firebase() {
  if (app) return app;
  const { initializeApp, cert, getApps } = await import('firebase-admin/app');
  const cuenta = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  app = getApps()[0] || initializeApp({ credential: cert(cuenta), projectId: process.env.FIREBASE_PROJECT_ID || cuenta.project_id, storageBucket: process.env.FIREBASE_STORAGE_BUCKET });
  return app;
}

export async function guardarLead(lead, fotos) {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const a = await firebase();
    const { getFirestore, FieldValue } = await import('firebase-admin/firestore');
    const ref = getFirestore(a).collection('leads').doc();
    const rutas = [];
    if (fotos.length && process.env.FIREBASE_STORAGE_BUCKET) {
      const { getStorage } = await import('firebase-admin/storage');
      const bucket = getStorage(a).bucket();
      for (const [i, f] of fotos.entries()) {
        const ruta = `leads/${ref.id}/foto-${i + 1}.${f.tipo.split('/')[1]}`;
        await bucket.file(ruta).save(f.buffer, { contentType: f.tipo, resumable: false });
        rutas.push(ruta);
      }
    }
    await ref.set({ ...lead, fotos: rutas, creadoServidor: FieldValue.serverTimestamp() });
    return ref.id;
  }
  if (process.env.VERCEL_ENV === 'production') throw new Error('Firebase no está configurado en producción');
  const id = crypto.randomUUID();
  const dir = path.resolve('.leads-dev');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify({ ...lead, fotos: fotos.map((f) => f.nombre) }, null, 2));
  return id;
}
