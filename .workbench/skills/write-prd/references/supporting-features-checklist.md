# Supporting features checklist

Features that clients rarely mention but almost every product needs. For each item write one result in the PRD section "Hasil checklist PRD": F-xx (feature added from a client answer), Q-xxx (question added with a proposed default), or `tidak relevan` with a reason.

## Accounts and access

- [ ] How each role logs in (from class B) and what happens when someone forgets the password: self-service (email link, OTP) or reset by staff? Self-service by OTP or SMS costs money (level 3).
- [ ] Who creates, edits, and deactivates accounts for each role? Who creates the very first admin?
- [ ] Can a user change the identifier they log in with (email, phone) themselves, or only through staff?
- [ ] What happens to a deactivated user's data and open items?
- [ ] Is a temporary password forced to change on first login?

## Data management

- [ ] For every main entity: who can create, view, edit, deactivate, and (if allowed by class B) delete it?
- [ ] Search and filters that people will need on each list (by name, number, status, period).
- [ ] Settings and reference data the client changes over time (prices, fees, categories, limits): who manages them, and is history kept?
- [ ] Is there existing data to import (from kickoff)? One-time import or a repeatable feature?

## Reports and exports

- [ ] Which numbers does each role need at a glance (dashboard)?
- [ ] Which periodic recaps are needed (daily, monthly, per category), and who reads them?
- [ ] Is export needed (Excel, PDF, print)? Which reports?
- [ ] Are receipts or proofs given to end users (printed slip, PDF)?

## Notifications

- [ ] Which events should reach whom (approval, rejection, new record, reminder)?
- [ ] Channel: in-app only, email, WhatsApp/SMS (paid, level 3)?
- [ ] If there are no notifications, how does a user learn that something changed?

## Audit and accountability

- [ ] Which actions must show who did them and when (see the audit section of the domain checklist modules)?
- [ ] Can users see the history of their own records?

## Non-functional

- [ ] Devices per role (phone, laptop) and the main one for each role.
- [ ] Expected volumes (users, records per month) from kickoff.
- [ ] Languages and time zone from class B.
