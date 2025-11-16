/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
// Prisma client types are generated and may not be fully resolved by TS linter
import { config } from 'dotenv';
config();

import { PrismaClient } from '../src/lib/generated/prisma/client.js';
import { auth } from '../src/lib/auth.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seed...');

  // Créer les rôles
  console.log('📝 Création des rôles...');

  const roles = [
    {
      name: 'ADMIN',
      description: 'Administrateur du système',
    },
    {
      name: 'ELEVE',
      description: 'Élève',
    },
    {
      name: 'PROF',
      description: 'Professeur',
    },
  ] as const;

  const createdRoles = await Promise.all(
    roles.map(async (role) => {
      const existingRole = await prisma.role.findUnique({
        where: { name: role.name },
      });

      if (existingRole) {
        console.log(`   ⚠️  Le rôle ${role.name} existe déjà`);
        return existingRole;
      }

      const newRole = await prisma.role.create({
        data: role,
      });
      console.log(`   ✅ Rôle ${role.name} créé`);
      return newRole;
    }),
  );

  // Créer l'utilisateur admin
  console.log("👤 Création de l'utilisateur admin...");

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';
  const adminName = process.env.ADMIN_NAME || 'Administrateur';

  // Vérifier si l'admin existe déjà
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`   ⚠️  L'utilisateur admin existe déjà (${adminEmail})`);

    // Mettre à jour le rôle si nécessaire
    const adminRole = createdRoles.find((r) => r.name === 'ADMIN');
    if (adminRole && existingAdmin.roleId !== adminRole.id) {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: { roleId: adminRole.id },
      });
      console.log(`   ✅ Rôle ADMIN assigné à l'utilisateur existant`);
    } else if (adminRole && existingAdmin.roleId === adminRole.id) {
      console.log(`   ✅ L'utilisateur admin a déjà le rôle ADMIN`);
    }
  } else {
    try {
      // Utiliser l'API interne de Better-Auth pour créer l'utilisateur
      // Cela garantit que le mot de passe est correctement hashé
      const result = await auth.api.signUpEmail({
        body: {
          email: adminEmail,
          password: adminPassword,
          name: adminName,
        },
      });

      if (result && result.user) {
        // Assigner le rôle ADMIN
        const adminRole = createdRoles.find((r) => r.name === 'ADMIN');
        if (adminRole) {
          await prisma.user.update({
            where: { id: result.user.id },
            data: { roleId: adminRole.id },
          });
          console.log(
            `   ✅ Utilisateur admin créé avec succès (${adminEmail})`,
          );
          console.log(`   ✅ Rôle ADMIN assigné`);
          console.log(`   📧 Email: ${adminEmail}`);
          console.log(`   🔑 Mot de passe: ${adminPassword}`);
        }
      } else {
        throw new Error("Erreur lors de la création de l'utilisateur admin");
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Erreur inconnue';
      console.error(
        "   ❌ Erreur lors de la création de l'utilisateur admin:",
        errorMessage,
      );
      console.log(
        '   💡 Vérifiez que la configuration Better-Auth est correcte',
      );
      throw error;
    }
  }

  console.log('✨ Seed terminé avec succès!');
  console.log('');
  console.log('📋 Résumé:');
  console.log(`   - ${createdRoles.length} rôles créés/vérifiés`);
  console.log(`   - Utilisateur admin: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
