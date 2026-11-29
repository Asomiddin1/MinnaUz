import { ArgumentMetadata, Injectable, PipeTransform, ValidationPipe } from '@nestjs/common';
import {
  AuthorizeQueryDto,
  RegisterClientDto,
  RevokeTokenDto,
  TokenRequestDto,
} from '../../oauth/dto/oauth.dto';

const OAUTH_PROTOCOL_DTOS = new Set<unknown>([
  AuthorizeQueryDto,
  RegisterClientDto,
  RevokeTokenDto,
  TokenRequestDto,
]);

/**
 * Enforces strict `forbidNonWhitelisted: true` across the entire API while
 * allowing external OAuth 2.1 / RFC 7591 protocol endpoints to strip unknown
 * client extension parameters (`whitelist: true`) instead of rejecting them.
 */
@Injectable()
export class AppValidationPipe implements PipeTransform {
  private readonly strictPipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  private readonly oauthProtocolPipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: false,
  });

  transform(value: unknown, metadata: ArgumentMetadata) {
    if (metadata.metatype && OAUTH_PROTOCOL_DTOS.has(metadata.metatype)) {
      return this.oauthProtocolPipe.transform(value, metadata);
    }
    return this.strictPipe.transform(value, metadata);
  }
}
