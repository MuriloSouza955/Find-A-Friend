import express from 'express'
import { PrismaClient } from '@prisma/client'
import { PrismaPetsRepository } from './repositories/prisma/pets-repository'
import { PrismaOrgsRepository } from './repositories/prisma/orgs-repository'
import { CreateOrgUseCase } from './use-cases/create-org'
import { AuthenticateOrgUseCase } from './use-cases/authenticate-org'
import { CreatePetUseCase } from './use-cases/create-pet'
import { GetPetByIdUseCase } from './use-cases/get-pet-by-id'
import { ListPetsByFiltersUseCase } from './use-cases/list-pets-by-filters'
import { OrgsController } from './http/controllers/orgs-controller'
import { PetsController } from './http/controllers/pets-controller'
import { createOrgsRoutes } from './http/routes/orgs-routes'
import { createPetsRoutes } from './http/routes/pets-routes'

export function createApp(prismaClient: PrismaClient) {
  const app = express()

  app.use(express.json())

  // Repositories
  const petsRepository = new PrismaPetsRepository(prismaClient)
  const orgsRepository = new PrismaOrgsRepository(prismaClient)

  // Use Cases
  const createOrgUseCase = new CreateOrgUseCase(orgsRepository)
  const authenticateOrgUseCase = new AuthenticateOrgUseCase(orgsRepository)
  const createPetUseCase = new CreatePetUseCase(petsRepository, orgsRepository)
  const getPetByIdUseCase = new GetPetByIdUseCase(petsRepository, orgsRepository)
  const listPetsByFiltersUseCase = new ListPetsByFiltersUseCase(
    petsRepository,
    orgsRepository
  )

  // Controllers
  const orgsController = new OrgsController(createOrgUseCase, authenticateOrgUseCase)
  const petsController = new PetsController(
    createPetUseCase,
    getPetByIdUseCase,
    listPetsByFiltersUseCase
  )

  // Routes
  app.use(createOrgsRoutes(orgsController))
  app.use(createPetsRoutes(petsController))

  return app
}

