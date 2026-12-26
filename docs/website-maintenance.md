# Website maintenance

The production workflow checks the form after deployment and every six hours. It sends an empty request that must fail validation before any mail is sent. The separate mail readiness check authenticates without sending mail.

If the contact check fails, inspect the failing step and compare the current production commit with the last passing deployment. For a confirmed release regression, select the last passing production deployment in Vercel, verify its preview and use Instant Rollback. Rerun Production callback check and revert the offending change in Git before the next release. For mail-only failures, check the provider and account configuration first. No deployment credentials are stored in Actions.

Website maintenance runs weekly and on the first of each month. Its summary shows mobile performance and accessibility scores. Review the JSON artifacts for failing audits and check any links blocked by remote sites manually. Check the registry and certificate renewal settings if expiry checks fail.

The monthly run restores a Git archive, installs from the lockfile and runs the site tests. Download the tested source artifact within 60 days for recovery. It excludes hosting configuration, secrets and mailbox data. Review business and privacy details in January and July.

## Private lead totals

From a linked checkout with Vercel access, run locally with a recent CLI.

```sh
set -o pipefail
vercel logs runtime -e production --since 30m --query mts_lead --limit 10000 --json | node scripts/lead-report.mjs
```

Counts are events within available log retention. Phone and email clicks do not confirm a conversation. Sent counts indicate mail server acceptance. Do not publish logs or treat short samples as monthly totals.
