from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import User
from app.schemas import UserLanguageUpdate, UserProfileUpdate, UserOut
from app.auth.dependencies import get_current_user
from app.brain.prompts import get_all_languages, LANGUAGE_META

router = APIRouter(prefix="/api", tags=["api"])


@router.get("/languages")
async def get_languages():
    langs = get_all_languages()
    return {
        code: {
            "name": meta["name"],
            "native": meta["native"],
            "bcp47": meta["bcp47"],
            "transliteration_hint": meta.get("transliteration_hint", ""),
        }
        for code, meta in langs.items()
    }


@router.get("/user/language")
async def get_user_language(current_user: User = Depends(get_current_user)):
    return {"language": current_user.language}


@router.put("/user/language")
async def set_user_language(
    update: UserLanguageUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if update.language not in LANGUAGE_META:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported language. Supported: {list(LANGUAGE_META.keys())}",
        )
    current_user.language = update.language
    await db.commit()
    return {"language": current_user.language}


@router.put("/user/profile", response_model=UserOut)
async def update_profile(
    update: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if update.display_name is not None:
        current_user.display_name = update.display_name
    await db.commit()
    await db.refresh(current_user)
    return current_user
