# The egress proxy image: Squid, allowing HTTPS tunnels to a short list of host names.
# Build context: the repository root. See infra/egress/squid.conf for the policy and
# infra/docker-compose.yml for the two instances (one for the gateway, one for the systems).
#
# Alpine keeps it small, and Squid runs as its own unprivileged user. Base images are pinned
# by digest: `just pin-images` refreshes them.

FROM alpine:3.24.4@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
LABEL org.opencontainers.image.title="lb-egress" \
      org.opencontainers.image.description="Allowlisted HTTPS egress proxy for the gateway and the systems." \
      org.opencontainers.image.source="https://github.com/Landry12-BAS/Portfolio"
# Alpine packages are not pinned by version: a release branch only receives fixes, and a
# pinned point release disappears from the mirror the next time Alpine rebuilds it. The upgrade
# comes first because Alpine ships fixes to its packages before it builds a new base image, and
# the scan in images.yml stops a release that lacks one.
# hadolint ignore=DL3017,DL3018
RUN apk upgrade --no-cache \
 && apk add --no-cache squid
COPY --chmod=0444 infra/egress/squid.conf /etc/squid/squid.conf
COPY --chmod=0555 infra/egress/entrypoint.sh /usr/local/bin/lb-egress
# Squid's own user (uid and gid 31), created by the package. The number is what
# docker-compose.yml gives the tmpfs mounts, so the two must agree.
USER 31:31
EXPOSE 3128
ENTRYPOINT ["/usr/local/bin/lb-egress"]
