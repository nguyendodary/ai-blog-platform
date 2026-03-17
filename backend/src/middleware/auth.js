import { clerkMiddleware, getAuth, clerkClient } from '@clerk/express';
import dotenv from 'dotenv';

dotenv.config();

function looksLikePlaceholder(v) {
  if (typeof v !== 'string') return true;
  const s = v.trim();
  if (!s) return true;
  return s.includes('...') || s.toLowerCase().includes('your_');
}

let cachedMiddleware = null;

function getClerkAuthMiddleware() {
  if (cachedMiddleware) return cachedMiddleware;

  const publishableKey = process.env.CLERK_PUBLISHABLE_KEY;
  const secretKey = process.env.CLERK_SECRET_KEY;

  const hasValidPublishable =
    typeof publishableKey === 'string' &&
    publishableKey.trim().startsWith('pk_') &&
    !looksLikePlaceholder(publishableKey);

  const hasValidSecret =
    typeof secretKey === 'string' &&
    secretKey.trim().startsWith('sk_') &&
    !looksLikePlaceholder(secretKey);

  // If keys are not configured, run as unauthenticated backend (public endpoints still work).
  cachedMiddleware = (hasValidPublishable && hasValidSecret)
    ? clerkMiddleware()
    : (req, res, next) => next();

  return cachedMiddleware;
}

// Attach Clerk auth to every request (lazy-init so env is settled)
export const clerkAuth = (req, res, next) => getClerkAuthMiddleware()(req, res, next);

// Helper to fetch email if missing from JWT claims
async function getEmailSafely(auth) {
  let email = auth.sessionClaims?.email;
  if (!email && auth.userId) {
    try {
      const user = await clerkClient.users.getUser(auth.userId);
      email = user.emailAddresses[0]?.emailAddress;
    } catch (err) {
      console.error('Failed to fetch user email from Clerk:', err);
    }
  }
  return email;
}

// Require a valid Clerk session
export const requireAuth = async (req, res, next) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const email = await getEmailSafely(auth);
  
  req.userId = auth.userId;
  req.userEmail = email;
  next();
};

// Require the user's email to match ADMIN_EMAIL
export const requireAdmin = async (req, res, next) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const email = await getEmailSafely(auth);

  if (email !== process.env.ADMIN_EMAIL) {
    console.log(`Admin access denied. Evaluated email is ${email}, expected ${process.env.ADMIN_EMAIL}`);
    return res.status(403).json({ error: 'Forbidden: Admins only' });
  }

  req.userId = auth.userId;
  req.userEmail = email;
  next();
};
