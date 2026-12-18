import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class GenerateDokkaiDto {
  @IsString()
  @IsIn(['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'])
  level: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

  @IsString()
  @IsNotEmpty()
  topic: string;
}
