import 'dotenv/config'
import { prisma } from './database/prisma'
import { createApp } from './app'

const app = createApp(prisma)

const PORT = process.env.PORT || 3333

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

