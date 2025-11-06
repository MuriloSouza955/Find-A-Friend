import { Router } from 'express'
import { OrgsController } from '../controllers/orgs-controller'
import { validate } from '../middlewares/validate'
import { createOrgSchema, loginOrgSchema } from '../validators/org-validators'

export function createOrgsRoutes(orgsController: OrgsController) {
  const router = Router()

  router.post('/orgs', validate(createOrgSchema), (req, res) =>
    orgsController.create(req, res)
  )

  router.post('/sessions', validate(loginOrgSchema), (req, res) =>
    orgsController.authenticate(req, res)
  )

  return router
}

