/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
// Prisma client types are generated and may not be fully resolved by TS linter
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware } from 'better-auth/api';
import prisma from './prisma.js';
import type { UserWithRoleResult } from './types/prisma.js';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url, token }) => {
      console.log('sendResetPassword');
      console.log('User:', user.email);
      console.log('URL fournie par Better-Auth:', url);
      console.log('Token:', token);

      // Construire l'URL de réinitialisation
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/set-password?token=${token}`;
      console.log('Reset password URL:', resetUrl);

      // Envoyer l'email ici avec resetUrl
      // Exemple: await sendEmail(user.email, resetUrl);

      return Promise.resolve();
    },
  },
  emailVerification: {
    sendVerificationEmail: ({ user, url, token }) => {
      console.log('sendVerificationEmail');
      console.log('User:', user.email);
      console.log('URL fournie par Better-Auth:', url);
      console.log('Token:', token);

      // Utiliser l'URL fournie par Better-Auth directement
      // ou la construire manuellement si nécessaire
      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/email-verification?token=${token}`;
      console.log('Verification URL:', verificationUrl);
      // Envoyer l'email ici avec verificationUrl
      // Exemple: await sendEmail(user.email, verificationUrl);
      return Promise.resolve();
    },
    autoSignInAfterVerification: true,
  },
  user: {
    additionalFields: {
      // Ne pas inclure 'role' car c'est une relation Prisma, pas un champ direct
      // Seul 'roleId' doit être dans additionalFields
      roleId: {
        type: 'string',
        required: false,
        defaultValue: null,
        input: false, // Empêche l'utilisateur de définir ce champ lors de l'inscription
      },
    },
  },
  trustedOrigins: ['http://localhost:3000', 'http://localhost:3001'],
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      // Ne traiter que /get-session pour éviter d'interférer avec d'autres endpoints
      if (ctx.path !== '/get-session') {
        return; // Ne rien faire pour les autres endpoints
      }

      console.log('=== AFTER HOOK /get-session ===');
      const ctxAny = ctx as any;

      // Essayer différentes façons d'accéder à la réponse
      const sessionData =
        ctxAny.returned ||
        ctxAny.context?.returned ||
        ctxAny.response?.data ||
        ctxAny.data;

      if (!sessionData) {
        console.log('No session data found in any context property');
        return;
      }

      console.log('Found session data:', JSON.stringify(sessionData, null, 2));

      if (sessionData?.user?.id) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
          const userWithRole = (await prisma.user.findUnique({
            where: { id: sessionData.user.id },
            include: { role: true },
          })) as UserWithRoleResult;

          console.log(
            'userWithRole from DB:',
            JSON.stringify(userWithRole, null, 2),
          );

          if (userWithRole?.role) {
            // Enrichir la session avec le rôle
            const enriched = {
              ...sessionData,
              user: {
                ...sessionData.user,
                role: userWithRole.role.name,
                roleId: userWithRole.roleId ?? undefined,
              },
            };

            // Essayer de mettre à jour dans différentes propriétés
            if (ctxAny.returned !== undefined) {
              ctxAny.returned = enriched;
            } else if (ctxAny.context) {
              ctxAny.context.returned = enriched;
            } else if (ctxAny.response) {
              ctxAny.response.data = enriched;
            }

            console.log('Enriched session:', JSON.stringify(enriched, null, 2));
          }
        } catch (error) {
          console.error('Error in after hook:', error);
          // Ne pas modifier ctx.returned en cas d'erreur pour éviter de casser la réponse
        }
      }
    }),
  },
});
