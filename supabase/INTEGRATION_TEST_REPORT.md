# Integration test report – 2026-11-29

## A. Real Supabase project `ydverzcofnydgozmtcaf` (executed against the live database, role `anon`, rolled back afterwards)
| # | Test | Result |
|---|---|---|
| 1 | Connect, list tables/buckets (project was empty before) | PASS |
| 2 | Migrations applied (schema, RPC, revoke) | PASS |
| 3 | Credit registration saves lead (name sanitised) | PASS |
| 4 | Same phone in two formats (`0812-3450-0001`, `+62 812 3450 0001`) → 1 lead, no duplicate | PASS |
| 5 | Invalid phone/email rejected (`invalid_customer`) | PASS |
| 6 | Bot honeypot filled → pretends OK, nothing stored | PASS |
| 7 | Credit simulation stored with vehicle, OTR, DP %, DP amount, financing, tenor, installment, assumptions JSON | PASS |
| 8 | Invalid tenor (37) rejected | PASS |
| 9 | Test drive stored (name, phone, email, vehicle, date, time, notes sanitised, status `new`, timestamp) | PASS |
| 10 | Test drive date in the past rejected | PASS |
| 11 | WhatsApp click stored anonymously (no customer) | PASS |
| 12 | WhatsApp click linked to existing customer + simulation by phone | PASS |
| 13 | `anon` cannot SELECT customer tables / INSERT directly / call internal functions | PASS (permission denied) |
| 14 | RLS enabled on all 6 tables; test rows rolled back (all tables 0 rows) | PASS |
| 15 | Supabase security advisor: only the 4 intentional public entry points flagged | PASS |

## B. Website in headless Chromium (desktop 1280×800 and mobile 390×844), Supabase RPC calls intercepted and answered by a mock
Script: `tests/e2e_browser.py`.
| Test | Desktop | Mobile |
|---|---|---|
| Credit registration → `submit_credit_lead` sent BEFORE step 2 opens | PASS | PASS |
| Only the public key is sent (no service_role) | PASS | PASS |
| Customer kept after navigating away/back | PASS | PASS |
| Simulation payload complete, success page shown | PASS | PASS |
| Test drive payload complete, confirmation shown | PASS | PASS |
| WhatsApp: click recorded first, then redirect to `wa.me/6287713750093` with message | PASS | PASS |
| WhatsApp on vehicle page: vehicle-specific message + vehicle saved | PASS | PASS |
| WhatsApp with Supabase unreachable → still redirected (≈0.1 s) | PASS | PASS |
| WhatsApp with Supabase taking 6 s → redirected after 2.5 s | PASS | PASS |
| No JavaScript errors, no horizontal scroll | PASS | PASS |

## C. NOT yet verified (needs your Vercel/Supabase keys, which I cannot access)
- A real HTTPS request from the deployed Vercel site to Supabase (needs `SUPABASE_URL` + `SUPABASE_ANON_KEY` set in Vercel and a redeploy).
- Real WhatsApp app opening on a physical phone.
Checklist after redeploy: submit one test drive and one credit simulation from your phone, tap a WhatsApp button, then confirm rows in Supabase → Table Editor.
