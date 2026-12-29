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
}