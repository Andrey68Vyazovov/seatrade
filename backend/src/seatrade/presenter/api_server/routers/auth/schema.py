from pydantic import BaseModel, field_validator


class LoginRequest(BaseModel):
    username: str
    password: str

    @field_validator("username", "password")
    @classmethod
    def min_length(cls, v: str) -> str:
        if len(v) <= 3:
            raise ValueError("must be more than 3 characters")
        return v


class RegisterRequest(BaseModel):
    username: str
    password: str

    @field_validator("username", "password")
    @classmethod
    def min_length(cls, v: str) -> str:
        if len(v) <= 3:
            raise ValueError("must be more than 3 characters")
        return v


class TokensResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str = "user"
