---
title: "Crypto events"
description: "Crypto KYC, trading and reward event definitions and fields."
---

<EventCatalog scope="crypto" lang="en">

<template #title>

# Crypto events

</template>


Crypto events (the `crypto` preset) cover KYC, trading, and rewards for crypto exchanges and wallets.

> Note:
> Crypto is an **industry preset enabled by your Product’s market category**. Set the Product’s market category to Crypto to enable the corresponding industry events. See [Event catalog & validation](/en/tracking/events/catalog-validation).

S2S v3 and Partner Postback v2 share these event definitions. Every event also carries the [base properties](/en/tracking/events/common-fields) (event name, occurrence time, usable identity and applicable end-user IP). The tables below show event-specific fields and applicable shared-field requirements.

Use the **same `identity.client_user_id`** on all events. RevoSurge uses this ID to link a user's conversion to the campaign that brought them.

## Interactive explorer

Pick an event to preview its fields and copy an S2S JSON or cURL example.

</EventCatalog>
