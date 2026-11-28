import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalUnifiedJwtAuthGuard extends AuthGuard([
  'jwt',
  'mcp-oauth',
]) {
  handleRequest(_err: any, user: any) {
    return user || null;
  }
}
