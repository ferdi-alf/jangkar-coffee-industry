---
name: domain-checklist-money
type: reference
scope: global
version: 0.2.0
status: draft
description: Domain checklist module for any system that holds or moves money (savings, wallets, deposits, loans, fees, payroll, points with cash value); every item becomes a rule, a client question, or an explicit not-relevant.
depends_on: []
stacks: []
verification: "A weaker model running domain-discovery with this module raises the money questions found manually in the SiBankSampah dry run"
---

# Domain checklist: money

Use this module in `domain-discovery` whenever the system stores a balance, records payments, or calculates an amount of money. It is domain-neutral: the examples use generic terms (account, balance, transaction). Translate them into the project glossary.

## How to use

1. Go through every section below. For each item write one result in the "Hasil checklist domain" table of `docs/domain/rules.md`:
   - **R-xxx**: the answer is already known from the client (input or a `dijawab` question) → write or reference the rule.
   - **Q-xxx**: the answer is unknown → add a question with a proposed default answer. Never pick the answer yourself.
   - **tidak relevan**: with a one-line reason (for example "no balance is stored").
2. An item that looks obvious still needs a result. "Obvious" answers are where projects disagree most.
3. Items marked **(blocking)** must be answered before the system design.

## 1. Ledger and balance

- [ ] **(blocking)** Is there a stored balance per account, or only a list of payments? Which events increase it and which decrease it? List every transaction type.
- [ ] Must the account holder see every transaction (statement), including corrections?
- [ ] Can a balance ever be negative? If yes, for which transaction types and up to what limit?
- [ ] Are there minimum or maximum amounts per transaction type (minimum withdrawal, maximum top-up, minimum remaining balance)?
- [ ] Is there an opening balance or data to migrate from an old system? Who certifies it?

Default proposal when unknown: every change is one immutable transaction row; balance = sum of transactions; balance cannot go negative; the holder sees every transaction.

## 2. Held or reserved amounts

- [ ] **(blocking)** Is there any transaction that is requested now and settled later (withdrawal request, pending payment, order awaiting approval)?
- [ ] While it is pending, is its amount held from the balance, so other deductions cannot use it ("available balance" vs "balance")?
- [ ] What happens to the held amount when the request is rejected, cancelled, or expires? Is there an expiry?
- [ ] Is the balance checked again at settlement time?

Default proposal: pending amounts are held; available balance = balance − pending; checked again at settlement.

## 3. Dates of transactions (backdating)

- [ ] **(blocking)** Is the transaction date always the time it is recorded, or may staff enter an earlier date (paper records, offline days)?
- [ ] If backdating is allowed: how far back, who may do it, and which price, rate, or fee applies: the one on the transaction date or the one on the recording date?
- [ ] Are there closed periods (month-end closing) after which nothing may be recorded or changed?
- [ ] Which time zone defines "today" and "this month" for limits and reports?

Default proposal: transaction date = recording time; no backdating; periods follow the project time zone.

## 4. Corrections and reversals

- [ ] **(blocking)** How is a wrong transaction fixed: a correcting transaction, a reversal of the original, or editing/deleting it? (Editing or deleting money records breaks the audit trail; propose correction or reversal.)
- [ ] Who may correct or reverse, and is a reason mandatory?
- [ ] Is there a short undo window for the person who recorded it, or only a correction by a supervisor?
- [ ] Can a correction make the balance negative?
- [ ] Do corrections appear in the holder's statement?

Default proposal: never edit or delete; fix with a correcting transaction by a supervisor role with a mandatory reason, visible to the holder.

## 5. Calculation and rounding

- [ ] **(blocking)** What is the formula for every calculated amount (price × quantity, percentage fee, interest, tax)? Ask for one worked example from the client.
- [ ] Unit and precision of every quantity (kg to 0.1, pieces, hours) and of money (whole rupiah, cents).
- [ ] Rounding direction (down, nearest, up) and **where** rounding happens: per line, per transaction, or only on the total. Who receives the fraction?
- [ ] Are rates or prices fixed or changeable? (Fees and deductions have their own section below.) When they change, do old transactions keep the old value (store a history and copy the value into each transaction)?
- [ ] Are there sanity limits to catch typing errors (unusually large quantity or amount)? Block or only warn?

Default proposal: integer money in the smallest unit; round down per line; changeable values keep history and are copied into each transaction; warn on unusually large values.

## 6. Fees, deductions, and shares

- [ ] **(blocking)** Is any part of a transaction kept by the organization or passed to a third party (operational fee, admin fee, commission, profit share, tax)? Ask even when the input does not mention it; clients often treat it as obvious.
- [ ] For each one: percentage or fixed amount? What is the current value? (Propose a concrete number for the client to confirm.)
- [ ] On which transaction types is it applied (deposit, withdrawal, sale, payout), and when (at recording, at settlement, monthly)?
- [ ] Who receives it, and must the system track the organization's share as its own balance or report?
- [ ] Can the value change? When it changes, do old transactions keep the value that applied then (store the rate and the amount in each transaction)?
- [ ] Does the account holder see the gross amount, the deduction, and the net amount on each transaction?

Default proposal: deductions are applied at recording time, stored per transaction (rate and amount), shown to the holder as gross − deduction = net, and changeable by the top admin role with history.

## 7. Dual roles and segregation of duties

- [ ] **(blocking)** Can one person hold two roles, especially staff who are also account holders?
- [ ] May anyone record, approve, or correct a transaction on their **own** account? (Default: no.)
- [ ] For every approval step: if the only person with that role is also the account holder, who approves instead?
- [ ] Do any two steps require two different people (maker–checker), for example recording vs approving a withdrawal?
- [ ] Can one identity (phone number, email) be shared by several account holders, for example one family phone?

Default proposal: nobody acts on their own account; a named fallback role handles the case where the only approver is the account holder; one identity per account holder.

## 8. Audit trail

- [ ] Which actions must be logged with who, when, and what changed: corrections, reversals, price/fee/rate changes, role changes, account deactivation, password resets by staff, exports of personal financial data.
- [ ] Who may read the audit log, and how long is it kept?
- [ ] Must periodic reconciliation (stored balance vs sum of transactions) run, and who receives discrepancies?

Default proposal: log all actions above; readable by the top admin role; daily reconciliation reported to the top admin role.

## Also check

- Periodic obligations (monthly dues, instalments): can one period be paid twice? Paid automatically or on request? Partial payment allowed?
- Cash handling: is money physically handed over? Who confirms the handover, and is a receipt needed?
- Third-party money services (payment gateway, OTP, transfer): cost and who pays it are level 3 decisions for Ferdi.
