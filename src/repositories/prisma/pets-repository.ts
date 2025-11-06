import { PrismaClient } from '@prisma/client'
import { Pet, CreatePetData, PetFilters } from '../../domain/entities/pet'
import { PetsRepository } from '../../domain/repositories/pets-repository'

export class PrismaPetsRepository implements PetsRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreatePetData): Promise<Pet> {
    const pet = await this.prisma.pet.create({
      data,
    })

    return {
      id: pet.id,
      name: pet.name,
      description: pet.description ?? undefined,
      age: pet.age as Pet['age'],
      size: pet.size as Pet['size'],
      energy: pet.energy as Pet['energy'],
      independence: pet.independence as Pet['independence'],
      environment: pet.environment as Pet['environment'],
      orgId: pet.orgId,
      createdAt: pet.createdAt,
      updatedAt: pet.updatedAt,
    }
  }

  async findById(id: string): Promise<Pet | null> {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      include: { org: true },
    })

    if (!pet) return null

    return {
      id: pet.id,
      name: pet.name,
      description: pet.description ?? undefined,
      age: pet.age as Pet['age'],
      size: pet.size as Pet['size'],
      energy: pet.energy as Pet['energy'],
      independence: pet.independence as Pet['independence'],
      environment: pet.environment as Pet['environment'],
      orgId: pet.orgId,
      createdAt: pet.createdAt,
      updatedAt: pet.updatedAt,
    }
  }

  async findByFilters(filters: PetFilters): Promise<Pet[]> {
    const where: any = {
      org: {
        address: {
          contains: filters.city,
        },
      },
    }

    if (filters.name) {
      where.name = {
        contains: filters.name,
      }
    }
    if (filters.age) where.age = filters.age
    if (filters.size) where.size = filters.size
    if (filters.energy) where.energy = filters.energy
    if (filters.independence) where.independence = filters.independence
    if (filters.environment) where.environment = filters.environment

    const pets = await this.prisma.pet.findMany({
      where,
      include: { org: true },
    })

    return pets.map((pet) => ({
      id: pet.id,
      name: pet.name,
      description: pet.description ?? undefined,
      age: pet.age as Pet['age'],
      size: pet.size as Pet['size'],
      energy: pet.energy as Pet['energy'],
      independence: pet.independence as Pet['independence'],
      environment: pet.environment as Pet['environment'],
      orgId: pet.orgId,
      createdAt: pet.createdAt,
      updatedAt: pet.updatedAt,
    }))
  }
}

