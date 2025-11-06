import { Router } from 'express'
import { PetsController } from '../controllers/pets-controller'
import { authenticate } from '../middlewares/authenticate'
import { validate } from '../middlewares/validate'
import { validateQuery } from '../middlewares/validate'
import { createPetSchema } from '../validators/pet-validators'
import { listPetsSchema } from '../validators/pet-validators'

export function createPetsRoutes(petsController: PetsController) {
  const router = Router()

  router.post('/pets', authenticate, validate(createPetSchema), (req, res) =>
    petsController.create(req, res)
  )

  router.get('/pets/:id', (req, res) => petsController.getById(req, res))

  router.get('/pets', validateQuery(listPetsSchema), (req, res) =>
    petsController.listByFilters(req, res)
  )

  return router
}

