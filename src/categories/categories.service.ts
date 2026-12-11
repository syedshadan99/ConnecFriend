import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore) {}

  list() {
    return this.store.categories.filter((category) => category.active);
  }

  create(dto: CreateCategoryDto) {
    return this.store.runExclusive(async () => {
      const duplicate = this.store.categories.find(
        (category) => category.name.toLowerCase() === dto.name.toLowerCase(),
      );
      if (duplicate) {
        throw new ConflictException('Category name already exists');
      }

      const category = {
        id: this.store.nextCategoryId++,
        name: dto.name,
        description: dto.description,
        active: true,
      };
      this.store.categories.push(category);
      return category;
    });
  }

  update(id: number, dto: UpdateCategoryDto) {
    return this.store.runExclusive(async () => {
      if (
        dto.name === undefined &&
        dto.description === undefined &&
        dto.active === undefined
      ) {
        throw new BadRequestException('Update body cannot be empty');
      }

      const category = this.store.categories.find((item) => item.id === id);
      if (!category) {
        throw new NotFoundException('Category not found');
      }

      if (dto.name !== undefined) {
        const duplicate = this.store.categories.find(
          (item) => item.id !== id && item.name.toLowerCase() === dto.name?.toLowerCase(),
        );
        if (duplicate) {
          throw new ConflictException('Category name already exists');
        }
        category.name = dto.name;
      }
      if (dto.description !== undefined) category.description = dto.description;
      if (dto.active !== undefined) category.active = dto.active;

      return category;
    });
  }
}
