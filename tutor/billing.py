"""Only provider-verified events may change paid entitlements or rewarded hearts."""
import base64
import secrets
import os
import time
from datetime import datetime, timezone
from urllib.parse import parse_qs
from uuid import UUID

import httpx
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.exceptions import InvalidSignature
from fastapi import APIRouter, Depends, HTTPException, Request

def billing_router(authenticated, url):
    router=APIRouter()
    key_cache={}
    async def admin(client, method, path, payload):
        key=os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
        if not key: raise HTTPException(503,"Billing is not configured")
        response=await client.request(method,url+"/rest/v1/"+path,headers={"Authorization":"Bearer "+key,"apikey":key},json=payload)
        response.raise_for_status()

    @router.get("/billing/admob")
    async def reward(request:Request):
        units=set(filter(None,os.environ.get("ADMOB_REWARD_UNITS","").split(",")))
        if not units: raise HTTPException(503)
        raw=request.scope["query_string"]
        signed,separator,tail=raw.partition(b"&signature=")
        if not separator: raise HTTPException(400)
        try:
            sig,keyid=tail.decode("ascii").split("&key_id=")
            signature=base64.urlsafe_b64decode(sig+"="*(-len(sig)%4))
            params=parse_qs(signed.decode("ascii"),strict_parsing=True)
            if any(len(values)!=1 for values in params.values()): raise ValueError()
            unit=params["ad_unit"][0]
            if unit not in units or int(params["reward_amount"][0])!=1: raise ValueError()
            learner=str(UUID(params["user_id"][0]))
            tx=params["transaction_id"][0]
            if not tx or len(tx)>256: raise ValueError()
        except (ValueError,KeyError,UnicodeError) as e: raise HTTPException(400) from e
        async with httpx.AsyncClient(timeout=8) as client:
            if key_cache.get("until",0)<time.monotonic():
                response=await client.get("https://www.gstatic.com/admob/reward/verifier-keys.json")
                response.raise_for_status()
                key_cache.update(keys={str(k["keyId"]):k["pem"] for k in response.json()["keys"]},until=time.monotonic()+3600)
            pem=key_cache["keys"].get(keyid)
            if not pem: raise HTTPException(403)
            try:
                key=serialization.load_pem_public_key(pem.encode())
                key.verify(signature,signed,ec.ECDSA(hashes.SHA256()))
            except InvalidSignature as e: raise HTTPException(403) from e
            await admin(client,"POST","rpc/credit_ad_heart",{"tx":tx,"learner":learner})
        return {"ok":True}

    async def reconcile(uid):
        secret=os.environ.get("REVENUECAT_V1_KEY")
        if not secret: raise HTTPException(503)
        async with httpx.AsyncClient(timeout=10) as client:
            r=await client.get("https://api.revenuecat.com/v1/subscribers/"+uid,headers={"Authorization":"Bearer "+secret})
            r.raise_for_status()
            entry=r.json()["subscriber"]["entitlements"].get(os.environ.get("REVENUECAT_ENTITLEMENT","pro"))
            expiry=(entry.get("grace_period_expires_date") or entry.get("expires_date")) if entry else None
            active=bool(entry) and (not expiry or datetime.fromisoformat(expiry.replace("Z","+00:00"))>datetime.now(timezone.utc))
            await admin(client,"PATCH","profiles?id=eq."+uid,{"is_pro":active,"pro_expires_at":expiry})
        return {"pro":active}
    @router.post("/billing/sync")
    async def sync(headers=Depends(authenticated)):
        async with httpx.AsyncClient(timeout=8) as client:
            user=await client.get(url+"/auth/v1/user",headers=headers)
            user.raise_for_status()
        return await reconcile(str(UUID(user.json()["id"])))

    @router.post("/billing/revenuecat")
    async def webhook(request:Request):
        expected=os.environ.get("REVENUECAT_WEBHOOK_AUTH")
        if not expected or not secrets.compare_digest(expected,request.headers.get("authorization","")):
            raise HTTPException(401)
        event=(await request.json()).get("event",{})
        ids=set([event.get("app_user_id"),event.get("original_app_user_id")]+list(event.get("transferred_from",[]))+list(event.get("transferred_to",[])))
        for value in ids:
            try: uid=str(UUID(str(value)))
            except ValueError: continue
            await reconcile(uid)
        return {"ok":True}
    return router
