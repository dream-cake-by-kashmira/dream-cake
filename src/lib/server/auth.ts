import { NextResponse, type NextRequest } from 'next/server';
import { auth, clerkClient, verifyToken } from '@clerk/nextjs/server';
import {
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from '@/lib/admin-auth';
import { getServerEnv } from './env';

export type AdminAuthResult =
  | { ok: true; userId: string }
  | { ok: false; response: NextResponse };

export async function requireAdminSession(req?: NextRequest): Promise<AdminAuthResult> {
  const { clerkSecretKey, adminClerkUserId, adminEmail } = getServerEnv();

  if (!clerkSecretKey) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required. Clerk server credentials are not configured.' },
        { status: 401 }
      ),
    };
  }

  let userId: string | null = null;

  try {
    const session = await auth();
    if (session?.userId) {
      userId = session.userId;
    }

    if (!userId && req) {
      const authHeader = req.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice('Bearer '.length).trim();
        if (token) {
          const verified = await verifyToken(token, { secretKey: clerkSecretKey });
          if (verified?.sub) {
            userId = verified.sub;
          }
        }
      }
    }
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid or expired authentication token.' },
        { status: 401 }
      ),
    };
  }

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  if (
    adminClerkUserId &&
    isAuthorizedAdminAccount({
      userId,
      verifiedEmails: [],
      allowedUserIdsEnv: adminClerkUserId,
      allowedEmailsEnv: adminEmail,
    })
  ) {
    return { ok: true, userId };
  }

  try {
    const client = await clerkClient();
    const clerkUser = await client.users.getUser(userId);
    const verifiedEmails = extractVerifiedClerkEmails(clerkUser.emailAddresses);
    const authorized = isAuthorizedAdminAccount({
      userId,
      verifiedEmails,
      allowedUserIdsEnv: adminClerkUserId,
      allowedEmailsEnv: adminEmail,
    });

    if (!authorized) {
      return {
        ok: false,
        response: NextResponse.json(
          {
            error: `Forbidden: Only the authorized owner account (${adminEmail}) can access admin endpoints.`,
          },
          { status: 403 }
        ),
      };
    }

    return { ok: true, userId };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: Unable to verify admin account authorization.' },
        { status: 403 }
      ),
    };
  }
}
