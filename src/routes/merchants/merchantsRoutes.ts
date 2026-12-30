import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { merchantService } from '../../services/merchantsService'

export async function merchantsRoutes(fastify: FastifyInstance) {

  fastify.get('/merchants/profile/:userId', { preHandler: [(fastify as any).authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { userId } = request.params as { userId: string }
    const user = (request as any).user

    // Cada um vê o próprio perfil; só ADMIN vê o dos outros
    if (user.role !== 'ADMIN' && user.userId !== userId) {
      return reply.status(403).send({ message: 'Forbidden' })
    }

    try {
      const data = await merchantService.getProfile(userId)
      return reply.send(data)
    } catch (err: any) {
      return reply.status(err.response?.status || 500).send(err.response?.data || { message: 'Internal server error' })
    }
  })

    // O lojista vem sempre do token de login: ninguém consegue conectar a conta de outro
  fastify.get('/merchants/mercadopago/status', { preHandler: [(fastify as any).authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { merchantId } = (request as any).user
    if (!merchantId) {
      return reply.send({ connected: false, connectedAt: null, hasMerchant: false })
    }

    try {
      const status = await merchantService.getMercadoPagoStatus(merchantId)
      return reply.send({ ...status, hasMerchant: true })
    } catch (err: any) {
      request.log.error(`Mercado Pago status failed: ${err.message}`)
      return reply.status(502).send({ message: 'Não foi possível consultar a conexão agora' })
    }
  })

  fastify.post('/merchants/mercadopago/connect', { preHandler: [(fastify as any).authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { merchantId } = (request as any).user
    if (!merchantId) {
      return reply.status(409).send({ message: 'Complete o perfil da loja antes de conectar' })
    }

    try {
      return reply.send(await merchantService.getMercadoPagoAuthorizationUrl(merchantId))
    } catch (err: any) {
      request.log.error(`Mercado Pago connect failed: ${err.message}`)
      return reply.status(502).send({ message: 'Não foi possível iniciar a conexão agora' })
    }
  })
}