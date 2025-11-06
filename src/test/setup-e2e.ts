import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'
import { randomUUID } from 'crypto'
import { resolve } from 'path'
import { existsSync, unlinkSync } from 'fs'

function generateDatabaseURL() {
  // Usar caminho absoluto para evitar problemas
  const testDbPath = resolve(process.cwd(), `test_${randomUUID()}.db`)
  return `file:${testDbPath}`
}

export async function setupTestDatabase() {
  const originalDatabaseURL = process.env.DATABASE_URL || 'file:./dev.db'
  const databaseURL = generateDatabaseURL()
  
  // Salvar a URL original para restaurar depois
  process.env.ORIGINAL_DATABASE_URL = originalDatabaseURL
  process.env.DATABASE_URL = databaseURL
  
  // Garantir que JWT_SECRET está definido
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-secret-key'
  }

  // Usar db push para criar o schema diretamente (mais rápido para testes)
  try {
    execSync('npx prisma db push --skip-generate --accept-data-loss', {
      env: {
        ...process.env,
        DATABASE_URL: databaseURL,
      },
      stdio: 'pipe',
      cwd: process.cwd(),
    })
  } catch (error: any) {
    console.error('Erro ao criar banco de dados de teste:', error.message)
    if (error.stdout) console.error('stdout:', error.stdout.toString())
    if (error.stderr) console.error('stderr:', error.stderr.toString())
    throw error
  }

  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseURL,
      },
    },
  })

  // Verificar se o banco foi criado corretamente
  try {
    await prisma.$connect()
  } catch (error) {
    throw new Error(`Falha ao conectar ao banco de dados de teste: ${databaseURL}`)
  }

  return prisma
}

export async function cleanupTestDatabase(prisma: PrismaClient) {
  await prisma.$disconnect()
  
  // Limpar arquivo de banco de dados de teste
  const databaseURL = process.env.DATABASE_URL
  if (databaseURL && databaseURL.startsWith('file:')) {
    const dbPath = databaseURL.replace('file:', '')
    if (existsSync(dbPath)) {
      try {
        unlinkSync(dbPath)
      } catch (error) {
        // Ignorar erros ao deletar arquivo
      }
    }
  }
  
  // Restaurar DATABASE_URL original
  if (process.env.ORIGINAL_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.ORIGINAL_DATABASE_URL
  }
}

