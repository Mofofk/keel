#!/usr/bin/env bash
# Call a Keel function on onyx-1: ./call.sh <keyname> <Func> [args...]
set -euo pipefail
cd "$(dirname "$0")"
GNOKEY=${GNOKEY:-gnokey}
GNOHOME=${GNOHOME:-.secrets/gnohome}
key=$1; fn=$2; shift 2
argv=(); for a in "$@"; do argv+=(-args "$a"); done
"$GNOKEY" maketx call -pkgpath gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1 -func "$fn" "${argv[@]}" \
  -gas-fee 300000ugnot -gas-wanted 60000000 -broadcast -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  -insecure-password-stdin -home "$GNOHOME" "$key" < .secrets/keypass.txt 2>&1 | grep -v "Enter password"
