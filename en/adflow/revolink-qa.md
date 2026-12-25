---
title: Revolink FAQ and error codes
description: Find redirect errors and resolve blocked popups, safe page redirects and missing impressions.
---

# Revolink FAQ and error codes {#troubleshooting}

## Why did the safe page open? {#safe-page}

If support confirms **`NO_BID`**, no ad was available. The safe page is the expected fallback. You can keep your current setup. Timeouts, disabled links and unapproved destinations can also lead to the same page, so the page alone cannot tell you the cause.

## How do I check the redirect? {#verify}

Open the browser’s developer tools on the source page. In **Network**, enable **Preserve log**. Click a regular link in the current tab and select **Doc**. Find the entry `GET` request. Look for a `302` response followed by a request to the URL in `Location`.

A `302` can have an empty body. A request to the destination confirms that the browser followed the redirect. Even if that page returns `200`, an impression requires the ad to display and the service to receive a valid impression callback.

## Where can I find an error code? {#error-codes}

- **If you see a request**, go to **Network → Doc** in the tab where the page opens. Select each document request and check **Headers → General → Status Code**. For the entry, **Response Headers → Location** shows the destination. [Chrome Network panel reference](https://developer.chrome.com/docs/devtools/network/reference/)
- **If there is no request**, check the address bar for a popup warning and **Console** for script errors.

## What to do by symptom {#actions}

<div class="adflow-table" role="region" aria-label="Revolink troubleshooting for publishers" tabindex="0">

| Symptom or status | What to do |
| --- | --- |
| No window opens | A blocked popup may leave no request or error code. Try the same URL as a regular link in the current tab. If it works, check that the click handler opens the window directly. |
| The browser shows <code>ERR_<wbr>CONNECTION_<wbr>REFUSED</code> | There may be no HTTP status. Find the host marked `(failed)` in Network. Check the link expiry, connection and service availability. |
| Entry `400` or `404` | Copy the full URL again. Check for truncation, encoding changes or extra parameters. |
| Entry `403` | Match the HTTPS page that triggered the click, including its subdomain, to the source registered for the account. |
| Entry `204` | Check for a prefetch, image request or `iframe`. Click the regular link on the source page to navigate directly. |
| The safe page opens | Ask support to check the visit. No bid is an expected fallback. For recurring timeouts, share the time and duration. For a disabled link or an unapproved destination, ask your account manager to check the configuration. |
| Destination `4xx` or either step returns `5xx`, such as `503` | Record which step failed, the host and the status. Retry the original link once later and contact support if it still fails. |
| The destination returns `200` but impressions stay at zero | Check Network and Console for failed assets or scripts. Closing the page early, switching tabs or disabling scripts can prevent confirmation. Ask support to check the callback. Do not send it yourself. |

</div>

## What should I share with support? {#support}

When contacting your account manager, include the time and time zone, source host, link name or masked ID, device, browser, status and destination host. Mask full URLs, query strings, cookies and credentials in screenshots.

For placement reports, see [Requests without bids or impressions](./no-ad-display#no-bid). Revolink visits and placement requests measure different events.

[Back to Revolink setup](./revolink#setup)
