# Role interaction check

Run this after the roles and features are listed, whenever one person can hold more than one role (role model tier 2 or 3) or the answer is still unknown. It finds the cases that a feature-by-feature PRD misses. For each item write one result in "Hasil checklist PRD": a rule (R-xxx in the domain documents), a question (Q-xxx with a proposed default), or `tidak relevan` with a reason.

## 1. Combined roles

- [ ] List the role combinations that can occur (for example staff + customer, approver + requester).
- [ ] How does a person with several roles log in? One account with several menus, or one account per role? (If roles use different login identifiers, this is a real choice.)
- [ ] Which menu or home page does a combined user land on?

## 2. Acting on one's own records

For every feature where one role acts on a record owned by another role (records, approves, corrects, pays, edits, deactivates):

- [ ] May the actor perform it when they are also the owner of the record? Default proposal: no.
- [ ] If not: which role does it instead? Write the fallback per feature.

## 3. Only one person in a role

- [ ] For every approval or correction step: if only one person holds the approving role and that person is the owner, who acts? (Example: the only treasurer withdraws their own savings.)
- [ ] Must the organization keep at least two people in a role, or is there a fallback role?

## 4. Separation of duties

- [ ] Are there steps that must be done by two different people (maker–checker)? Example: one person records, another approves.
- [ ] Can a single role both change a setting (price, fee) and benefit from it?

## 5. Visibility across roles

- [ ] Which role can see records it cannot act on (for example a manager who can view but not process withdrawals)?
- [ ] Which data must stay hidden from other end users (other customers' balances, contact details)?

Every "no" from the client in section 2 becomes a domain rule and a policy condition in the system design.
