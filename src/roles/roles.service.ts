/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
// Prisma client types are generated and may not be fully resolved by TS linter
import { Injectable } from '@nestjs/common';
import { CrudService } from '../common/services/crud.service.js';
import prisma from '../lib/prisma.js';
import type { Role } from '../lib/generated/prisma/client.js';

export interface CreateRoleDto extends Record<string, unknown> {
  name: string;
  description?: string | null;
}

export interface UpdateRoleDto extends Partial<CreateRoleDto> {
  name?: string;
  description?: string | null;
}

@Injectable()
export class RolesService extends CrudService<
  Role,
  CreateRoleDto,
  UpdateRoleDto
> {
  protected readonly prisma = prisma;
  protected readonly modelName = 'role'; // Prisma utilise le nom du modèle en minuscule

  /**
   * Récupère tous les rôles (override pour debug)
   */
  async findAll() {
    console.log('RolesService.findAll appelé');
    try {
      const roles = await prisma.role.findMany();
      console.log('Rôles trouvés directement avec Prisma:', roles);
      return roles;
    } catch (error) {
      console.error('Erreur dans RolesService.findAll:', error);
      throw error;
    }
  }

  /**
   * Récupère un rôle par son nom
   * @param name - Le nom du rôle
   * @returns Le rôle trouvé ou null
   */
  async findByName(name: string) {
    return await prisma.role.findUnique({
      where: { name },
    });
  }

  /**
   * Vérifie si un rôle existe par son nom
   * @param name - Le nom du rôle
   * @returns true si le rôle existe, false sinon
   */
  async existsByName(name: string): Promise<boolean> {
    const role = await this.findByName(name);
    return role !== null;
  }
}
