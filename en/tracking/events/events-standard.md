---
title: "Standard events"
description: "Standard registration, consent, app lifecycle and financial event fields with S2S and Postback examples."
---

<EventCatalog scope="standard" lang="en">

<template #title>

# Standard events

</template>


**Audience:** Engineers, technical integrators

Standard events (the `general.core` preset) are **auto-enabled for every product** — no subscription needed. They cover user lifecycle, verification & consent, app lifecycle, and financial events. For gaming-specific events see [iGaming events](/en/tracking/events/events-igaming).

For crypto exchanges and wallets, see [Crypto events](/en/tracking/events/events-crypto).

S2S v3 and Partner Postback v2 share these event definitions. Every event also carries the [base properties](/en/tracking/events/common-fields) (event name, occurrence time, usable identity and applicable end-user IP). The tables below show event-specific fields and applicable shared-field requirements.

## Interactive explorer

Pick an event to preview its fields and copy an S2S JSON or cURL example.

</EventCatalog>

### Registration device collection {#registration-device}

- Capture the device actually used to complete **this registration**. For `referral_register`, `identity.client_user_id` identifies the newly registered user; `context.referral_client_user_id` identifies the referrer. The device fields describe the **new user**, not the referrer.
- Do not substitute a device from a different login. Capture the registration-time values even if delivery is delayed.
- Preserve the reported model identifier. Do not infer a specific model from screen resolution alone.
- Omit unavailable fields; do not send empty strings or `-`. The sender must enforce device ownership and this omission rule. The backend does not establish the actual source device or consistently remove placeholder strings.
