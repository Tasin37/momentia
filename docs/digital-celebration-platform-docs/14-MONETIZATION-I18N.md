# Monetization and Internationalization

## Monetization
Do not delay core workflow validation. Potential model: free tier with limited templates/basic publishing; premium one-time template purchase or feature unlock; subscription only if recurring value is proven.

## Commerce controls
Calculate prices and entitlements server-side. Store integer minor units and ISO currency. Never trust browser-supplied price, discount or payment status. Verify webhook signatures, enforce idempotency, grant entitlements only after confirmed server-side payment. Define refund/chargeback workflows.

## Market considerations
Support Bangladesh and international users. Evaluate providers for supported countries, settlement, fees, currencies, refunds and compliance. Do not assume one provider supports every market. Review tax and consumer obligations with qualified advisers.

## Localization
Support English and Bangla UI where translation quality can be maintained. Use translation keys; keep UI translations separate from user-authored content. Use locale-aware dates/numbers and IANA time zones. Test Bangla fonts, line-height, mixed scripts and mobile wrapping.

## Currency
Use ISO 4217 codes and integer minor units. Format by locale and disclose charged currency before checkout.
