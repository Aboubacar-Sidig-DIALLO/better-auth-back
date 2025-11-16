# Service CRUD Générique

Ce service CRUD générique permet de créer rapidement des services pour n'importe quel modèle Prisma sans dupliquer le code.

## Utilisation

### 1. Créer un service qui étend `CrudService`

```typescript
import { Injectable } from '@nestjs/common';
import { CrudService } from '../common/services/crud.service.js';
import prisma from '../lib/prisma.js';
import type { YourModel } from '../lib/generated/prisma/client.js';

export interface CreateYourModelDto {
  // Définir les champs requis pour la création
  name: string;
  description?: string;
}

export interface UpdateYourModelDto extends Partial<CreateYourModelDto> {}

@Injectable()
export class YourModelService extends CrudService<
  YourModel,
  CreateYourModelDto,
  UpdateYourModelDto
> {
  protected readonly prisma = prisma;
  protected readonly modelName = 'yourModel'; // Nom du modèle Prisma (camelCase)

  // Vous pouvez ajouter des méthodes spécifiques ici
  async findByCustomField(field: string): Promise<YourModel | null> {
    return prisma.yourModel.findUnique({
      where: { customField: field },
    });
  }
}
```

### 2. Créer un controller

```typescript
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
} from '@nestjs/common';
import { YourModelService, CreateYourModelDto, UpdateYourModelDto } from './your-model.service.js';

@Controller('api/your-models')
export class YourModelController {
  constructor(private readonly yourModelService: YourModelService) {}

  @Get()
  async findAll() {
    return this.yourModelService.findAll({
      // Relations à inclure (optionnel)
      relatedModel: true,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.yourModelService.findOne(id, {
      relatedModel: true,
    });
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateYourModelDto) {
    return this.yourModelService.create(createDto);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateYourModelDto,
  ) {
    return this.yourModelService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    await this.yourModelService.remove(id);
    return { message: 'Deleted successfully' };
  }
}
```

### 3. Créer un module

```typescript
import { Module } from '@nestjs/common';
import { YourModelController } from './your-model.controller.js';
import { YourModelService } from './your-model.service.js';

@Module({
  controllers: [YourModelController],
  providers: [YourModelService],
  exports: [YourModelService],
})
export class YourModelModule {}
```

## Méthodes disponibles

Le service générique fournit automatiquement :

- `findAll(include?)` - Récupère tous les enregistrements
- `findOne(id, include?)` - Récupère un enregistrement par ID
- `create(createDto, include?)` - Crée un nouvel enregistrement
- `update(id, updateDto, include?)` - Met à jour un enregistrement
- `remove(id)` - Supprime un enregistrement

## Exemple : Service Roles

Voir `src/roles/roles.service.ts` pour un exemple complet d'implémentation.

