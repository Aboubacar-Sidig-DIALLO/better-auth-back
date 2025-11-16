/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
// Prisma client types are generated and may not be fully resolved by TS linter
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { RolesService } from './roles.service.js';
import type { CreateRoleDto, UpdateRoleDto } from './roles.service.js';

@Controller('api/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  async findAll() {
    try {
      const roles = await this.rolesService.findAll();
      console.log('Roles trouvés:', roles);
      return roles;
    } catch (error) {
      console.error('Erreur dans findAll roles:', error);
      throw error;
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const role = await this.rolesService.findOne(id, {
      users: true,
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createRoleDto: CreateRoleDto) {
    // Vérifier si le rôle existe déjà
    const existing = await this.rolesService.findByName(createRoleDto.name);
    if (existing) {
      throw new ConflictException(
        `Role with name "${createRoleDto.name}" already exists`,
      );
    }

    return this.rolesService.create(createRoleDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    // Si le nom est mis à jour, vérifier qu'il n'existe pas déjà
    if (updateRoleDto.name) {
      const existing = await this.rolesService.findByName(updateRoleDto.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Role with name "${updateRoleDto.name}" already exists`,
        );
      }
    }

    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    await this.rolesService.remove(id);
    return { message: 'Role deleted successfully' };
  }
}
