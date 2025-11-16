// Prisma client types are generated and may not be fully resolved by TS linter
import { Injectable, NotFoundException } from '@nestjs/common';
import type { PrismaClient } from '../../lib/generated/prisma/client.js';

/**
 * Service CRUD générique et réutilisable pour tous les modèles Prisma
 * @template T - Le type du modèle Prisma (ex: User, Role, etc.)
 * @template CreateDto - Le DTO pour la création
 * @template UpdateDto - Le DTO pour la mise à jour
 */
@Injectable()
export abstract class CrudService<
  T,
  CreateDto extends Record<string, unknown>,
  UpdateDto extends Partial<CreateDto>,
> {
  protected abstract readonly prisma: PrismaClient;
  protected abstract readonly modelName: string;

  /**
   * Récupère tous les enregistrements
   * @param include - Relations à inclure (optionnel)
   * @returns Liste de tous les enregistrements
   */
  async findAll(include?: Record<string, boolean>): Promise<T[]> {
    const model = (this.prisma as unknown as Record<string, unknown>)[
      this.modelName
    ] as
      | {
          findMany: (args: {
            include?: Record<string, boolean>;
          }) => Promise<T[]>;
        }
      | undefined;

    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma client`);
    }

    return model.findMany({
      include,
    });
  }

  /**
   * Récupère un enregistrement par son ID
   * @param id - L'ID de l'enregistrement
   * @param include - Relations à inclure (optionnel)
   * @returns L'enregistrement trouvé ou null
   */
  async findOne(
    id: string,
    include?: Record<string, boolean>,
  ): Promise<T | null> {
    const model = (this.prisma as unknown as Record<string, unknown>)[
      this.modelName
    ] as
      | {
          findUnique: (args: {
            where: { id: string };
            include?: Record<string, boolean>;
          }) => Promise<T | null>;
        }
      | undefined;

    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma client`);
    }

    return model.findUnique({
      where: { id },
      include,
    });
  }

  /**
   * Crée un nouvel enregistrement
   * @param createDto - Les données pour créer l'enregistrement
   * @param include - Relations à inclure (optionnel)
   * @returns L'enregistrement créé
   */
  async create(
    createDto: CreateDto,
    include?: Record<string, boolean>,
  ): Promise<T> {
    const model = (this.prisma as unknown as Record<string, unknown>)[
      this.modelName
    ] as
      | {
          create: (args: {
            data: CreateDto;
            include?: Record<string, boolean>;
          }) => Promise<T>;
        }
      | undefined;

    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma client`);
    }

    return model.create({
      data: createDto,
      include,
    });
  }

  /**
   * Met à jour un enregistrement
   * @param id - L'ID de l'enregistrement à mettre à jour
   * @param updateDto - Les données à mettre à jour
   * @param include - Relations à inclure (optionnel)
   * @returns L'enregistrement mis à jour
   * @throws NotFoundException si l'enregistrement n'existe pas
   */
  async update(
    id: string,
    updateDto: UpdateDto,
    include?: Record<string, boolean>,
  ): Promise<T> {
    // Vérifier que l'enregistrement existe
    const existing = await this.findOne(id);
    if (!existing) {
      throw new NotFoundException(`${this.modelName} with ID ${id} not found`);
    }

    const model = (this.prisma as unknown as Record<string, unknown>)[
      this.modelName
    ] as
      | {
          update: (args: {
            where: { id: string };
            data: UpdateDto;
            include?: Record<string, boolean>;
          }) => Promise<T>;
        }
      | undefined;

    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma client`);
    }

    return model.update({
      where: { id },
      data: updateDto,
      include,
    });
  }

  /**
   * Supprime un enregistrement
   * @param id - L'ID de l'enregistrement à supprimer
   * @throws NotFoundException si l'enregistrement n'existe pas
   */
  async remove(id: string): Promise<void> {
    // Vérifier que l'enregistrement existe
    const existing = await this.findOne(id);
    if (!existing) {
      throw new NotFoundException(`${this.modelName} with ID ${id} not found`);
    }

    const model = (this.prisma as unknown as Record<string, unknown>)[
      this.modelName
    ] as
      | {
          delete: (args: { where: { id: string } }) => Promise<void>;
        }
      | undefined;

    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma client`);
    }

    await model.delete({
      where: { id },
    });
  }
}
