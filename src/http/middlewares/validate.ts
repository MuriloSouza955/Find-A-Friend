import { Request, Response, NextFunction } from 'express'
import { ZodSchema } from 'zod'

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body)
      next()
    } catch (error: any) {
      if (error.errors) {
        return res.status(400).json({
          error: 'Dados inválidos',
          details: error.errors,
        })
      }
      return res.status(400).json({ error: 'Dados inválidos' })
    }
  }
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.query)
      next()
    } catch (error: any) {
      if (error.errors) {
        return res.status(400).json({
          error: 'Parâmetros inválidos',
          details: error.errors,
        })
      }
      return res.status(400).json({ error: 'Parâmetros inválidos' })
    }
  }
}

