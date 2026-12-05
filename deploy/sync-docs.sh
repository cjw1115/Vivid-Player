#!/usr/bin/env bash
set -euo pipefail

api='https://api.github.com/repos/cjw1115/Vivid-Player'
state=${STATE_DIRECTORY:?Run this script through vivid-docs-sync.service}
curl_args=(--fail --silent --show-error --location --proto '=https'
  --proto-redir '=https' --connect-timeout 8 --max-time 60 --retry 1)

revision=$(curl "${curl_args[@]}" --max-filesize 65536 \
  "$api/git/ref/heads/docs-publish" | python3 -c '
import json, re, sys
data = json.load(sys.stdin)
revision = data["object"]["sha"]
if data["ref"] != "refs/heads/docs-publish" or not re.fullmatch(r"[0-9a-f]{40}", revision):
    raise ValueError("Unexpected publication reference")
print(revision)
')

if [[ -f "$state/revision" ]] && [[ $(< "$state/revision") == "$revision" ]]; then
  exit 0
fi

archive=$(mktemp "$state/archive.XXXXXXXX")
trap 'rm -f -- "$archive" "$state/revision.next"' EXIT
curl "${curl_args[@]}" --max-filesize 20971520 -H 'Accept: application/vnd.github.raw+json' \
  --output "$archive" "$api/contents/site.tar.gz?ref=$revision"

# Use the same validated archive publisher for local and SSH-triggered releases.
SSH_ORIGINAL_COMMAND=publish-docs /usr/local/libexec/vivid-docs-publish < "$archive"
printf '%s\n' "$revision" > "$state/revision.next"
mv -f -- "$state/revision.next" "$state/revision"
