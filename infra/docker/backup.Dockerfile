# The backup image: pg_dump, age and rclone around infra/backup/backup.sh. Build context:
# the repository root. It runs once a night as a throwaway container (docker-compose.yml,
# service `backup`), as an unprivileged user, and holds no secret of its own.
#
# The Postgres client is the same major version as the server (17): pg_dump refuses to
# dump a newer server. Base images are pinned by digest: `just pin-images` refreshes them.

FROM alpine:3.24.4@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
LABEL org.opencontainers.image.title="lb-backup" \
      org.opencontainers.image.description="Nightly encrypted Postgres backup: pg_dump, age, rclone." \
      org.opencontainers.image.source="https://github.com/Landry12-BAS/Portfolio"
# Alpine packages are not pinned by version: a release branch only receives fixes, and a
# pinned point release disappears from the mirror the next time Alpine rebuilds it. The upgrade
# comes first because Alpine ships fixes to its packages before it builds a new base image, and
# the scan in images.yml stops a release that lacks one.
# hadolint ignore=DL3017,DL3018
RUN apk upgrade --no-cache \
 && apk add --no-cache bash age postgresql17-client rclone \
 && addgroup -S -g 10002 lbbackup \
 && adduser -S -u 10002 -G lbbackup -H -h /nonexistent -s /sbin/nologin lbbackup \
 && mkdir -m 0555 /usr/local/share/lb-backup
COPY --chmod=0555 infra/backup/backup.sh /usr/local/bin/lb-backup
# What the script sources and reads: the dump's arguments, and the tables whose rows it leaves out.
# Their folder is made above, with the mode a folder needs: a folder that COPY makes takes the
# mode given for the files, and 0444 on a folder lets nobody but root open what is in it. The
# first backup on the box stopped there, "lib.sh: Permission denied".
COPY --chmod=0444 infra/backup/lib.sh infra/backup/excluded-data.txt /usr/local/share/lb-backup/
ENV LB_BACKUP_SHARE=/usr/local/share/lb-backup
USER 10002:10002
# The build stops here if the user the backup runs as cannot read what the script needs.
RUN test -r "$LB_BACKUP_SHARE/lib.sh" && test -r "$LB_BACKUP_SHARE/excluded-data.txt"
ENTRYPOINT ["/usr/local/bin/lb-backup"]
