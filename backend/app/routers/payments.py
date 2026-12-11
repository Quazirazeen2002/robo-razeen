import hashlib
import os
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import Subscription
from app.schemas import PaymentIPNPayload, PaymentInitRequest, PaymentInitResponse

router = APIRouter(prefix="/api/payments", tags=["payments"])

PLAN_PRICING_BDT = {
    "monthly_199": {"amount": 199, "days": 30},
    "yearly_999": {"amount": 999, "days": 365},
}

SSLCOMMERZ_STORE_ID = os.getenv("SSLCOMMERZ_STORE_ID", "nctb_sandbox_store")
SSLCOMMERZ_STORE_PASSWD = os.getenv("SSLCOMMERZ_STORE_PASSWD", "nctb_sandbox_secret")
AAMARPAY_SIGNATURE_KEY = os.getenv("AAMARPAY_SIGNATURE_KEY", "aamarpay_sandbox_key")


@router.post("/init", response_model=PaymentInitResponse)
async def init_payment(
    req: PaymentInitRequest,
    session: Session = Depends(get_session),
) -> PaymentInitResponse:
    plan = PLAN_PRICING_BDT[req.plan_code]
    tran_id = f"NCTB-{uuid.uuid4().hex[:10].upper()}"

    sub = Subscription(
        user_id=req.user_id,
        plan_code=req.plan_code,
        amount_bdt=plan["amount"],
        gateway=req.gateway,
        payment_method=req.payment_method,
        tran_id=tran_id,
        status="pending",
    )
    session.add(sub)
    session.commit()

    # In production, call SSLCommerz /gwprocess/v4/api.php or aamarPay /jsonpost.php
    # server-side with store credentials and return the GatewayPageURL.
    sandbox_checkout_url = (
        f"/parent.html?checkout_demo=1&tran_id={tran_id}"
        f"&method={req.payment_method}&amount={plan['amount']}"
    )

    return PaymentInitResponse(
        tran_id=tran_id,
        gateway=req.gateway,
        payment_method=req.payment_method,
        amount_bdt=plan["amount"],
        currency="BDT",
        status="pending",
        checkout_url=sandbox_checkout_url,
        sandbox_mode=True,
        message_en=f"Checkout initialized via {req.gateway.upper()} ({req.payment_method.upper()}) for ৳{plan['amount']}.",
        message_bn=f"{req.gateway.upper()} ({req.payment_method.upper()})-এর মাধ্যমে ৳{plan['amount']} পেমেন্ট শুরু হয়েছে।",
    )


@router.post("/ipn")
async def handle_payment_ipn(
    payload: PaymentIPNPayload,
    session: Session = Depends(get_session),
) -> Dict[str, Any]:
    """
    SSLCommerz / aamarPay IPN Webhook handler.
    Verifies transaction existence, amount integrity, and optional store password hash.
    """
    sub = session.exec(
        select(Subscription).where(Subscription.tran_id == payload.tran_id)
    ).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Transaction ID not found.")

    if payload.store_passwd_hash:
        expected_hash = hashlib.md5(SSLCOMMERZ_STORE_PASSWD.encode("utf-8")).hexdigest()
        if payload.store_passwd_hash != expected_hash:
            raise HTTPException(status_code=403, detail="Invalid IPN signature hash.")

    if int(round(payload.amount)) != sub.amount_bdt:
        raise HTTPException(status_code=400, detail="Payment amount mismatch.")

    if payload.status in ("VALID", "VALIDATED"):
        days = PLAN_PRICING_BDT.get(sub.plan_code, {"days": 30})["days"]
        sub.status = "active"
        sub.val_id = payload.val_id
        sub.valid_until = datetime.utcnow() + timedelta(days=days)
    elif payload.status == "CANCELLED":
        sub.status = "cancelled"
    else:
        sub.status = "failed"

    sub.updated_at = datetime.utcnow()
    session.add(sub)
    session.commit()
    session.refresh(sub)

    return {
        "ok": True,
        "tran_id": sub.tran_id,
        "status": sub.status,
        "plan_code": sub.plan_code,
        "amount_bdt": sub.amount_bdt,
        "valid_until": sub.valid_until.isoformat() if sub.valid_until else None,
    }
