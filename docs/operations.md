# Operating the MTS Security website

## Accounts and approvals

Cynfinitely maintains the GitHub repository. The Vercel project is `mtssecurity` in the `cynfinitelys-projects` team. The production branch is `master`. The domain delegates DNS to Vercel. Hostinger handles delivery to the published contact mailbox. Domain registration, mailbox billing and the names of individual account holders require confirmation from MTS management.

Use the published business mailbox, info@mts-sicherheit.com, to reach MTS management for content and legal approvals. Record the approving person privately. Obtain written permission before publishing client references, staff photos, qualifications or vacancies.

## Mail delivery and rotation

1. Open Vercel's production runtime logs for `/api/send-email`. A successful send means the mail server accepted the message. Check the receiving inbox using a uniquely labelled test when delivery itself is in doubt.
2. Check the **Production callback check** in GitHub Actions. It checks the homepage, an individual service page, the contact endpoint and authenticated SMTP connectivity. For actual delivery errors search Vercel logs for `Callback delivery failed`. Check the Vercel firewall for rejected requests when there is no corresponding function log.
3. For rotation, coordinate a maintenance window with the mailbox administrator. Change the password in Hostinger, update the matching Vercel environments for `EMAIL_PASSWORD` and check `EMAIL_USER`. Redeploy each affected environment. Changing the password can affect email clients using the same account.
4. Run the production check and confirm receipt of a labelled test enquiry. Keep passwords in the provider password manager and Vercel's encrypted environment settings.
5. The production health endpoint requires `MAIL_HEALTH_TOKEN`. Rotate it in Vercel Production and the GitHub Actions secret together, then redeploy and run the check.

## Lead counts

In Vercel runtime logs select Production and search for `mts_lead`. Each matching application event contains a page path and one of `phone`, `email` or `sent`. Clicks count contact attempts. The server records `sent` after SMTP acceptance. Group the events by page and type for the selected period. Log retention and export limits follow the project's Vercel plan. No visitor IDs, form contents or URL parameters are included in these event payloads.

## Release and rollback

Open a pull request against `master`. Run the repository checks, review the preview and merge after CI passes. Vercel deploys the merge. Verify the production check in GitHub Actions and a page on the custom domain. For an incident, use the previous verified deployment in Vercel and revert the affected change through a pull request. Domain redirects and firewall settings are managed separately in Vercel.
