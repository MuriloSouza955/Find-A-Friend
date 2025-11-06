# Guia de Setup Rápido

## Resolvendo o erro "Environment variable not found: DATABASE_URL"

Se você está recebendo este erro, siga estes passos:

### 1. Instalar dependências (incluindo dotenv)

```bash
npm install
```

### 2. Criar o arquivo .env

Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="find-a-friend-secret-key-change-in-production"
```

**Opção 1 - Copiar do exemplo:**
```bash
cp env.example .env
```

**Opção 2 - Criar manualmente:**
```bash
cat > .env << EOF
DATABASE_URL="file:./dev.db"
JWT_SECRET="find-a-friend-secret-key-change-in-production"
EOF
```

### 3. Executar migrations do Prisma

```bash
npx prisma migrate dev
```

### 4. Gerar o Prisma Client

```bash
npx prisma generate
```

### 5. Iniciar o servidor

```bash
npm run dev
```

## Verificação

Após seguir os passos acima, o servidor deve iniciar sem erros. Se ainda houver problemas:

1. Verifique se o arquivo `.env` existe na raiz do projeto
2. Verifique se as variáveis estão corretas (sem espaços extras)
3. Certifique-se de que executou `npm install` para instalar o `dotenv`
4. Tente executar `npx prisma generate` novamente

## Estrutura esperada

```
Find-A-Friend/
├── .env                    ← Arquivo que você precisa criar
├── env.example            ← Arquivo de exemplo
├── prisma/
│   └── schema.prisma
├── src/
└── package.json
```

