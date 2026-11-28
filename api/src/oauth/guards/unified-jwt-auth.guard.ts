import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class UnifiedJwtAuthGuard extends AuthGuard(['jwt', 'mcp-oauth']) {}
