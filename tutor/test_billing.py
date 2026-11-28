"""Payment boundary tests with a local signer; no store or Supabase credentials."""
import base64
import os
import unittest
from unittest.mock import patch

import httpx
from fastapi import FastAPI
from fastapi.testclient import TestClient
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import ec
from billing import billing_router

class RewardTests(unittest.TestCase):
    def test_signed_callback_and_tampered_user(self):
        private=ec.generate_private_key(ec.SECP256R1())
        pem=private.public_key().public_bytes(serialization.Encoding.PEM,serialization.PublicFormat.SubjectPublicKeyInfo).decode()
        credits=[]
        def handler(request):
            if request.url.host=="www.gstatic.com":
                return httpx.Response(200,json={"keys":[{"keyId":7,"pem":pem}]})
            credits.append(request.read())
            return httpx.Response(204)
        app=FastAPI()
        app.include_router(billing_router(lambda:{}, "https://project.invalid"))
        real_client=httpx.AsyncClient
        def client(**kwargs):return real_client(transport=httpx.MockTransport(handler),**kwargs)
        fields="ad_unit=101&reward_amount=1&transaction_id=test1&user_id=07961a92-e101-4734-8c1a-aea20b662630"
        sig=base64.urlsafe_b64encode(private.sign(fields.encode(),ec.ECDSA(hashes.SHA256()))).decode().rstrip("=")
        target="/billing/admob?"+fields+"&signature="+sig+"&key_id=7"
        with patch.dict(os.environ,{"ADMOB_REWARD_UNITS":"101","SUPABASE_SERVICE_ROLE_KEY":"test"}),patch("billing.httpx.AsyncClient",side_effect=client):
            web=TestClient(app)
            self.assertEqual(web.get(target).status_code,200)
            self.assertEqual(web.get(target.replace("07961a92","07961a93")).status_code,403)
            self.assertEqual(web.get(target.replace("amount=1","amount=9")).status_code,400)
            self.assertEqual(len(credits),1)
            self.assertEqual(web.post("/billing/revenuecat",json={"event":{}}).status_code,401)
