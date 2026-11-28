import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface McpAuditEntry {
  userId?: string;
  grantId?: string;
  clientId?: string;
  transport: string;
  tier: number;
  toolName: string;
  action: string;
  targetType?: string;
  targetId?: string;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

@Injectable()
export class McpAuditService {
  private readonly logger = new Logger(McpAuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async log(entry: McpAuditEntry): Promise<void> {
    try {
      await this.prisma.mcpAuditLog.create({
        data: {
          userId: entry.userId,
          grantId: entry.grantId,
          clientId: entry.clientId,
          transport: entry.transport,
          tier: entry.tier,
          toolName: entry.toolName,
          action: entry.action,
          targetType: entry.targetType,
          targetId: entry.targetId,
          status: entry.status,
          metadata: (entry.metadata || undefined) as any,
          ipAddress: entry.ipAddress,
        },
      });
    } catch (err: any) {
      this.logger.warn(`Failed to write McpAuditLog: ${err.message}`);
    }
  }
}
