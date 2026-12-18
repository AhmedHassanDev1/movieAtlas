import { Expose } from "class-transformer"
import { Transform } from "class-transformer"
import { IsNotEmpty, IsString, MaxLength } from "class-validator"



export class ReviewBodyDTO {
    @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
    @IsString()
    @IsNotEmpty()
    @MaxLength(5000)
    content: string
}

export class ReviewResponseDTO {
    @Expose()
    id: string

    @Expose()
    title_id: string

    @Expose()
    content: string

    @Expose()
    name: string
    
    @Expose()
    source: string

    @Expose()
    user_id: string

    @Expose()
    avatar_path: string

    @Expose()
    create_at: string
}