import { PrismaClient } from '@prisma/client'

type ExtendedPrismaClient = ReturnType<typeof prismaClientSingleton>

const globalForPrisma = globalThis as unknown as {
    prisma: ExtendedPrismaClient | undefined
}

/**
 * Append Neon-specific connection pool params to the DATABASE_URL.
 * - connection_timeout: seconds to wait for a connection before giving up (default: 5)
 * - pool_timeout: seconds to wait for a slot in the pool (default: 10)
 * - connect_timeout: TCP-level connection timeout in seconds
 *
 * These prevent a slow or cold Neon instance from leaving serverless
 * functions hanging indefinitely, which exhausts connection limits.
 */
function buildDatasourceUrl(): string | undefined {
    const url = process.env.DATABASE_URL
    if (!url) return undefined
    try {
        const parsed = new URL(url)

        // CRITICAL: Neon serverless pooling safety
        // Prevents Prisma from ignoring the PgBouncer transaction mode during traffic spikes,
        // which violently crashes the DB and exhausts connections by forcing prepared statements.
        if (parsed.hostname.includes('pooler') && !parsed.searchParams.has('pgbouncer')) {
            parsed.searchParams.set('pgbouncer', 'true')
        }

        if (!parsed.searchParams.has('connection_timeout')) {
            parsed.searchParams.set('connection_timeout', '10')
        }
        if (!parsed.searchParams.has('pool_timeout')) {
            parsed.searchParams.set('pool_timeout', '10')
        }
        if (!parsed.searchParams.has('connect_timeout')) {
            parsed.searchParams.set('connect_timeout', '10')
        }
        return parsed.toString()
    } catch {
        // If the URL isn't parseable, fall back to it as-is
        return url
    }
}

const prismaClientSingleton = () => {
    const client = new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
        datasourceUrl: buildDatasourceUrl(),
        // Never return the password hash unless a query explicitly asks for it
        // (`select: { password: true }` or `omit: { password: false }`). Rows
        // passed to client components or returned from server actions are sent
        // to the browser, and `include: { user: true }` is easy to write.
        omit: {
            user: { password: true },
        },
    })
    
    return client.$extends({
        query: {
            $allModels: {
                async findMany({ args, query }) {
                    // Global memory protection: cap unbounded queries.
                    // Prevents fetching massive datasets at once. If 'take' is set manually, it overrides this.
                    if (args.take === undefined) {
                        args.take = 1000
                    }
                    return query(args)
                }
            }
        }
    })
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

/**
 * The `tx` client inside `prisma.$transaction(async (tx) => ...)`. Use this
 * instead of `Prisma.TransactionClient`, which describes the unextended client
 * and is not assignable from this one (the findMany cap and password omit).
 */
export type PrismaTransactionClient = Omit<
    ExtendedPrismaClient,
    '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

