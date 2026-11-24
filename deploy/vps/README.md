# VPS deployment

This deployment keeps the existing built Worker and runs it with a pinned Miniflare/workerd runtime on a single server. It preserves the D1 API using persistent local SQLite files; it does not connect to the hosted Sites database. The hosted Sites deployment is independent and unchanged.

- Runtime: `/opt/post-radar/runtime`, Node: `/opt/post-radar/node`.
- Release: `/opt/post-radar/current`, containing `dist/` and SQL migrations in `drizzle/`.
- Runtime secrets: `/etc/post-radar/app.env` (root/postradar, mode 640).
- State: `/var/lib/post-radar/data`; daily consistent SQLite backups: `/var/lib/post-radar/backups` (same server).
- systemd: `post-radar`, `post-radar-backup.timer`, `post-radar-cert-renew.timer`, `post-radar-digest.timer`.
- Nginx terminates HTTPS and checks Origin. On `offlist.work` it forwards requests to `offlist-auth` on loopback port 8788. The gateway strips incoming identity headers, validates a per-user session, and forwards only that identity to the app on loopback port 8787. Public pages do not require a session; live API searches do.
- The IP endpoint remains a separate private owner workspace with HTTP Basic authentication and the historical `vps-owner` identity. It is not shared with newly registered users.
- Password hash: `/etc/nginx/post-radar.htpasswd`; update with `htpasswd` interactively.
- Domain: `https://offlist.work`; HTTP and `www.offlist.work` redirect to that domain. The IP HTTPS endpoint remains available for the owner. Origin checks allow both domain names and the IP.
- Certificates: Let's Encrypt certificates for `offlist.work` / `www.offlist.work` and the IP; Certbot checks renewal twice daily. The domain certificate uses the webroot challenge in `/var/www/acme`.
- Canonical metadata points to `https://offlist.work`. Account pages and personal search URLs stay `noindex`; authenticated responses use `private, no-store`.
- `offlist-auth` stores email accounts, hashed magic-link tokens, hashed sessions and persistent request throttles in `/var/lib/post-radar/accounts.sqlite` (included in daily backups). Magic links expire after 15 minutes and are consumed transactionally once. A GET only presents confirmation, so email scanners cannot consume a link. Sessions expire after 30 days and logout revokes them immediately.
- Resend configuration belongs in `/etc/post-radar/auth.env` (root/postradar, mode 640): `RESEND_API_KEY` and `RESEND_FROM`, an address on a verified sending domain. Restart `offlist-auth` after changing it. An unconfigured or failed sender is shown as unavailable, never as a delivered email.
- Weekly digest: `post-radar-digest.timer` (Mon 09:00, `Persistent=true`) runs `post-radar-digest.service`, a oneshot that calls `digest.sh` to POST the loopback endpoint `/api/internal/digest`. The worker sends each active monthly subscriber an email of posts first seen since their last digest, then records `last_sent_at` in `digest_state`; a post already on the board is never re-added, so weeks do not duplicate. The worker reads `RESEND_API_KEY`, `RESEND_FROM`, `DIGEST_SECRET` and `PAYPAL_MONTH_PLAN_ID` from `/etc/post-radar/app.env` (the same Resend values as `auth.env`); `digest.sh` is fed `DIGEST_SECRET` through that file and passes it to curl via stdin so it stays out of the process arguments. The endpoint rejects any request without the matching `x-digest-secret` header. Install with `systemctl enable --now post-radar-digest.timer`; trigger once manually with `systemctl start post-radar-digest.service`.
- Login email requests are throttled per IP and recipient, with a daily 100-message abuse guard. These do not change the number of posts collected in a search. Nginx's domain access log omits query strings; account links must not be logged with their tokens. Password authentication is not exposed.

Use `systemctl status post-radar`, `journalctl -u post-radar`, and `nginx -t` for diagnostics. For updates, upload a separate release, run migrations through the runner, atomically switch the `current` symlink and restart the service. Keep the previous release for rollback. Back up the database before schema changes; rollback of code does not revert migrations.

API keys and SSH credentials never belong in this directory or release archives. Historical Sites searches and payments require a separate supported database export and migration; the VPS starts with a new private workspace. Stripe stays disabled until a merchant account is configured.
