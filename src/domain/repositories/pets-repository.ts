import { Pet, CreatePetData, PetFilters } from '../entities/pet'

export interface PetsRepository {
  create(data: CreatePetData): Promise<Pet>
  findById(id: string): Promise<Pet | null>
  findByFilters(filters: PetFilters): Promise<Pet[]>
}

