#!/usr/bin/env bash
# Deploy Keel to the gno.land Onyx testnet (onyx-1).
# Usage: ./deploy.sh [p|r|all]
# Needs a funded testnet key in $GNOHOME (default .secrets/gnohome) named $KEY,
# with its password in .secrets/keypass.txt. Never use a mainnet key.
set -euo pipefail
cd "$(dirname "$0")"
GNOKEY=${GNOKEY:-gnokey}
GNOHOME=${GNOHOME:-.secrets/gnohome}
KEY=${KEY:-nddeploy}
REMOTE=${REMOTE:-https://rpc.onyx.testnets.gno.land:443}
CHAIN=${CHAIN:-onyx-1}
ADDR=g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm
add() { # dir pkgpath
  "$GNOKEY" maketx addpkg -pkgdir "$1" -pkgpath "$2" -gas-fee 2000000ugnot -gas-wanted 400000000 \
    -max-deposit 100000000ugnot -broadcast -chainid "$CHAIN" -remote "$REMOTE" \
    -insecure-password-stdin -home "$GNOHOME" "$KEY" < .secrets/keypass.txt
}
what=${1:-all}
if [[ $what == p || $what == all ]]; then add gno/p/keelrate gno.land/p/$ADDR/keelrate; fi
if [[ $what == r || $what == all ]]; then add gno/r/keel/v1 gno.land/r/$ADDR/keel/v1; fi
