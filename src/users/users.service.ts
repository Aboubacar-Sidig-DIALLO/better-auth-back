import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import prisma from '../lib/prisma.js';

@Injectable()
export class UsersService {
  async findAll() {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        roleId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return users;
  }

  async create(createUserDto: {
    name: string;
    email: string;
    password: string;
    roleId?: string | null;
  }) {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà');
    }

    // Créer l'utilisateur via l'API Better-Auth en interne
    try {
      // Utiliser l'API Better-Auth pour créer l'utilisateur
      // Cela garantit que le mot de passe est correctement hashé
      const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
      const response = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: createUserDto.email,
          password: createUserDto.password,
          name: createUserDto.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 409 || errorData.message?.includes('existe')) {
          throw new ConflictException(
            'Un utilisateur avec cet email existe déjà',
          );
        }
        throw new Error(
          errorData.message || "Erreur lors de la création de l'utilisateur",
        );
      }

      const result = await response.json();

      if (!result || !result.user) {
        throw new Error("Erreur lors de la création de l'utilisateur");
      }

      // Assigner le rôle si roleId est fourni
      if (createUserDto.roleId) {
        await prisma.user.update({
          where: { id: result.user.id },
          data: { roleId: createUserDto.roleId },
        });
      }

      // Récupérer l'utilisateur créé avec le rôle assigné
      const user = await prisma.user.findUnique({
        where: { id: result.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          emailVerified: true,
          image: true,
          roleId: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return user;
    } catch (error: any) {
      if (error instanceof ConflictException) {
        throw error;
      }
      if (
        error.message?.includes('existe déjà') ||
        error.message?.includes('already exists')
      ) {
        throw new ConflictException(
          'Un utilisateur avec cet email existe déjà',
        );
      }
      throw new Error(
        error.message || "Erreur lors de la création de l'utilisateur",
      );
    }
  }

  async update(
    id: string,
    updateUserDto: { roleId?: string | null },
  ) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        roleId: updateUserDto.roleId ?? null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        roleId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async remove(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    await prisma.user.delete({
      where: { id },
    });

    return { success: true, message: 'Utilisateur supprimé avec succès' };
  }
}
