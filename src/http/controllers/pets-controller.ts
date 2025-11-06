import { Request, Response } from 'express'
import { CreatePetUseCase } from '../../use-cases/create-pet'
import { GetPetByIdUseCase } from '../../use-cases/get-pet-by-id'
import { ListPetsByFiltersUseCase } from '../../use-cases/list-pets-by-filters'
import { AuthRequest } from '../middlewares/authenticate'

export class PetsController {
  constructor(
    private createPetUseCase: CreatePetUseCase,
    private getPetByIdUseCase: GetPetByIdUseCase,
    private listPetsByFiltersUseCase: ListPetsByFiltersUseCase
  ) {}

  async create(req: AuthRequest, res: Response) {
    try {
      const result = await this.createPetUseCase.execute({
        ...req.body,
        orgId: req.orgId!,
      })
      return res.status(201).json(result)
    } catch (error: any) {
      if (error.message === 'ORG não encontrada') {
        return res.status(404).json({ error: error.message })
      }
      return res.status(400).json({ error: error.message })
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params
      const result = await this.getPetByIdUseCase.execute(id)
      return res.status(200).json(result)
    } catch (error: any) {
      if (error.message === 'Pet não encontrado' || error.message === 'ORG não encontrada') {
        return res.status(404).json({ error: error.message })
      }
      return res.status(400).json({ error: error.message })
    }
  }

  async listByFilters(req: Request, res: Response) {
    try {
      const filters = {
        city: req.query.city as string,
        name: req.query.name as string,
        age: req.query.age as any,
        size: req.query.size as any,
        energy: req.query.energy as any,
        independence: req.query.independence as any,
        environment: req.query.environment as any,
      }

      const result = await this.listPetsByFiltersUseCase.execute(filters)
      return res.status(200).json(result)
    } catch (error: any) {
      if (error.message === 'Cidade é obrigatória para listar pets') {
        return res.status(400).json({ error: error.message })
      }
      return res.status(400).json({ error: error.message })
    }
  }
}

