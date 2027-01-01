#!/bin/bash
# Lance tous les essais de l'Espace avec des données fictives. Aucun accès à Microsoft 365.
cd "$(dirname "$0")"; (cd .. && exec python3 -m http.server 8790 --bind 127.0.0.1 >/dev/null 2>&1) & P=$!; trap 'kill $P' EXIT; sleep 1; ko=0
for t in ${@:-demo bdemo dixsept quinze seize dixneuf graph bgraph gneuf vingt gvingt gperso visite gvisite gpieces gfils conseil gconseil pilotage gpilotage alertes galertes connexion poub glisse dos trois menu cles}; do
  if timeout 170 python3 "$t.py" > "$t.log" 2>&1 && ! grep -q "^ECHEC\|PAGE " "$t.log"; then echo "réussi  $t ($(grep -c '^ok' "$t.log") contrôles)"; else echo "ECHEC   $t"; tail -25 "$t.log" | cut -c1-600; ko=1; fi
done
exit $ko
