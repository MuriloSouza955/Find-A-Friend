import { Request, Response } from 'express'
import { CreateOrgUseCase } from '../../use-cases/create-org'
import { AuthenticateOrgUseCase } from '../../use-cases/authenticate-org'
import { AuthRequest } from '../middlewares/authenticate'

export class OrgsController {
  constructor(
    private createOrgUseCase: CreateOrgUseCase,
    private authenticateOrgUseCase: AuthenticateOrgUseCase
  ) {}

  async create(req: Request, res: Response) {
    try {
      const result = await this.createOrgUseCase.execute(req.body)
      return res.status(201).json(result)
    } catch (error: any) {
      if (error.message === 'Email já cadastrado') {
        return res.status(409).json({ error: error.message })
      }
      return res.status(400).json({ error: error.message })
    }
  }

  async authenticate(req: Request, res: Response) {
    try {
      const result = await this.authenticateOrgUseCase.execute(req.body)
      return res.status(200).json(result)
    } catch (error: any) {
      if (error.message === 'Credenciais inválidas') {
        return res.status(401).json({ error: error.message })
      }
      return res.status(400).json({ error: error.message })
    }
  }
}

