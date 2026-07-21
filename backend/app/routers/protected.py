from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError

from app.schemas.auth import TokenData
from app.services.auth_service import decode_access_token

router = APIRouter(prefix="/protected", tags=["protected"])
security = HTTPBearer()


@router.get("/")
def protected_route(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict[str, str]:
    try:
        token_data = decode_access_token(credentials.credentials)
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

    email = token_data.get("sub")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    return {"message": f"Hello {email}", "status": "authenticated"}
