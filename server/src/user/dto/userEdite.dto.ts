import { IsBoolean, IsOptional, IsString, ValidateIf } from "class-validator";


export class EditeProfileDTO {
    @IsOptional()
    @IsString()
    user_name?: string

    @IsOptional()
    @IsString()
    bio?: string

    // ValidateIf, not IsOptional: null must not reach the non-nullable columns
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    allow_rating?: boolean

    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    allow_watchlist?: boolean
}
