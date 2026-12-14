import { defineTool } from '../types';

export default defineTool({
  slug: 'jwt-decoder',
  name: 'JWT Decoder',
  seoTitle: 'JWT Decoder: Decode JSON Web Tokens and Check Expiration Online',
  description:
    'Free JWT decoder. See a JSON Web Token’s header, payload and claims, with exp, iat and nbf as readable dates and a live expiry countdown. Runs locally.',
  category: 'dev',
  icon: 'ShieldCheck',
  keywords: [
    'jwt decoder',
    'jwt decode',
    'decode jwt',
    'jwt decode online',
    'jwt parser',
    'json web token decoder',
    'jwt viewer',
    'jwt expiration check',
    'jwt exp to date',
    'bearer token decoder',
    'jwt claims',
    'id token decoder',
  ],
  intro:
    'Paste a JWT to see its header and payload as formatted JSON, with exp and iat converted to dates in your time zone and whether the token has expired.',
  howTo: [
    'Paste the token into “Paste a JWT”; a leading “Bearer ” is removed automatically.',
    'Check the status line for whether the token is still valid, and the registered claims table for issuer, subject, audience and times.',
  ],
  sections: [
    {
      heading: 'How a JWT is structured',
      body: [
        'A JSON Web Token (RFC 7519) is three Base64URL-encoded parts joined by dots: header.payload.signature. The header names the signing algorithm (for example HS256 or RS256), the payload holds the claims, and the signature proves the first two parts were not altered.',
        'The header and payload are only encoded, not encrypted, so never put passwords, API secrets or sensitive personal data in a JWT payload.',
      ],
    },
    {
      heading: 'Registered claims: exp, iat, nbf and more',
      body: [
        'iss is the issuer, sub the subject (usually the user ID), aud the audience and jti a unique token ID.',
        'exp (expiration), nbf (not before) and iat (issued at) are seconds since January 1, 1970 UTC, not milliseconds. Setting exp with JavaScript’s Date.now() produces a token that expires thousands of years from now.',
      ],
    },
    {
      heading: 'Decoding is not verifying',
      body: [
        'Verifying needs the shared secret for HS256, or the issuer’s public key for RS256 or ES256, typically from its JWKS endpoint (such as /.well-known/jwks.json). Use a maintained library such as jose for Node.js or PyJWT for Python.',
        'A token with "alg": "none" has no signature at all, and servers must reject it.',
      ],
    },
    {
      heading: 'Common JWT use cases',
      body: [
        'ID tokens from Google, Microsoft Entra ID, Auth0, Okta or AWS Cognito, and many OAuth 2.0 access tokens, are JWTs. To debug a 401 error, check that aud matches your API, iss matches the expected tenant, the token has not expired and the scopes or roles you need are present.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is it safe to paste a real token here?',
      a: 'The token is never sent anywhere. Still, a valid access token works like a password until it expires, so avoid pasting live production tokens into any website you don’t control.',
    },
    {
      q: 'Can this tool verify the signature?',
      a: 'No. Verification needs the secret or public key, which only your server should hold.',
    },
    {
      q: 'How do I convert exp to a date?',
      a: 'Multiply exp by 1,000 and pass it to new Date() in JavaScript, or use datetime.fromtimestamp(exp, tz=timezone.utc) in Python.',
    },
    {
      q: 'Why does it say “five-part encrypted JWT (JWE)”?',
      a: 'A JWE has five parts and an encrypted payload that can’t be read without the decryption key. A normal signed JWT (JWS) has three parts.',
    },
    {
      q: 'Why is my token not valid yet?',
      a: 'Its nbf (not before) time is in the future, often because the issuing server’s clock is ahead of yours; many libraries allow 30 to 60 seconds of clock skew.',
    },
    {
      q: 'What is the difference between an ID token and an access token?',
      a: 'An ID token tells your app who the user is; an access token grants access to an API. Only send access tokens to APIs.',
    },
  ],
  related: ['base64', 'json-formatter', 'timestamp-converter', 'hash-generator'],
  priority: 50,
  updated: '2026-10-29',
});
