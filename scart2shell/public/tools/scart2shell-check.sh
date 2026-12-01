#!/bin/sh
# scart2shell-check.sh: checks whether this machine is affected by
# CVE-1986-00021 (scart2shell).
#
# This is a parody. The script makes no network calls, reads nothing
# sensitive and changes nothing. It only prints text.
#
# Exit codes: 0 not affected, 1 vulnerable, 2 unknown (you own a CRT).

echo "scart2shell checker v1.0 (CVE-1986-00021)"
echo

echo "[*] Looking for SCART sockets on this computer..."
if ls /dev/scart* >/dev/null 2>&1; then
  echo "[!] Found /dev/scart. Please tell us how. We have questions."
  exit 1
fi
echo "    none found. Computers never had SCART. That's on us."
echo

echo "[*] Checking for a CRT within reach..."
echo "    can't tell from here. Look behind you."
echo

printf "Is there a TV in this room that is deeper than it is wide? [y/N] "
read -r answer
case "$answer" in
  y|Y|yes|YES)
    echo
    echo "[!] Probably VULNERABLE."
    echo "    Mitigation: unplug the SCART cable, or apply a strip of gaffa tape."
    exit 1
    ;;
  *)
    echo
    echo "[+] Not affected. You have a flat TV, and therefore other problems."
    exit 0
    ;;
esac
