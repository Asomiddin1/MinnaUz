import { IsArray, IsObject, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class AuthorizeQueryDto {
  @IsString()
  client_id!: string;

  @IsString()
  redirect_uri!: string;

  @IsString()
  response_type!: string;

  @IsString()
  code_challenge!: string;

  @IsString()
  code_challenge_method!: string;

  @IsOptional()
  @IsString()
  scope?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  state?: string;

  @IsOptional()
  @IsString()
  resource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  installation_name?: string;

  @IsOptional()
  @IsString()
  prompt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  nonce?: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  login_hint?: string;
}

export class ApproveConsentDto {
  @IsString()
  clientId!: string;

  @IsString()
  redirectUri!: string;

  @IsString()
  codeChallenge!: string;

  @IsString()
  codeChallengeMethod!: string;

  @IsArray()
  @IsString({ each: true })
  scopes!: string[];

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  resource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  installationName?: string;
}

export class DenyConsentDto {
  @IsString()
  clientId!: string;

  @IsString()
  redirectUri!: string;

  @IsOptional()
  @IsString()
  state?: string;
}

export class TokenRequestDto {
  @IsString()
  grant_type!: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  redirect_uri?: string;

  @IsOptional()
  @IsString()
  client_id?: string;

  @IsOptional()
  @IsString()
  code_verifier?: string;

  @IsOptional()
  @IsString()
  refresh_token?: string;

  @IsOptional()
  @IsString()
  resource?: string;

  @IsOptional()
  @IsString()
  scope?: string;

  @IsOptional()
  @IsString()
  client_secret?: string;

  @IsOptional()
  @IsString()
  client_assertion?: string;

  @IsOptional()
  @IsString()
  client_assertion_type?: string;
}

export class RevokeTokenDto {
  @IsString()
  token!: string;

  @IsOptional()
  @IsString()
  token_type_hint?: string;
}

export class RegisterClientDto {
  @IsString()
  @MaxLength(120)
  client_name!: string;

  @IsArray()
  @IsString({ each: true })
  redirect_uris!: string[];

  @IsOptional()
  @IsString()
  scope?: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  logo_uri?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  grant_types?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  response_types?: string[];

  @IsOptional()
  @IsString()
  token_endpoint_auth_method?: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  client_uri?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contacts?: string[];

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  tos_uri?: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  policy_uri?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  software_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  software_version?: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  jwks_uri?: string;

  @IsOptional()
  @IsObject()
  jwks?: Record<string, unknown>;
}

export class ConfirmActionDto {
  @IsString()
  @MaxLength(100)
  action!: string;

  @IsString()
  @MaxLength(200)
  targetId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  argsHash?: string;
}

export class VerifyConfirmActionDto {
  @IsString()
  @MaxLength(4096)
  token!: string;

  @IsString()
  @MaxLength(100)
  action!: string;

  @IsString()
  @MaxLength(200)
  targetId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  argsHash?: string;
}
