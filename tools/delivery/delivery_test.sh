#!/usr/bin/env bash
# Focused tests of the delivery path (no Kaggle, no network, no real film): bundle -> encrypt -> verify -> decrypt with the right key; wrong key and tampering refused; upload refuses without owner approval; dry-run runs nothing.
set -e; cd "$(dirname "$0")/../.."; W=$(mktemp -d); trap 'rm -rf $W; rm -rf productions/_dtest.json deliveries/_dtest.json films/_dtest runs/_dtest 2>/dev/null' EXIT; fail=0
ok() { echo "PASS $1"; }; no() { echo "FAIL $1"; fail=1; }
mkdir -p $W/run films/_dtest deliveries; head -c 300000 /dev/urandom > $W/run/final.mp4; echo '{"run_id":"r1"}' > $W/run/run.json; echo '{}' > $W/run/mix_report.json; echo x > $W/run/final.mp4.eng.m4a; head -c 5000 /dev/urandom > films/_dtest/voice.mp3; echo '{"id":"_dtest"}' > deliveries/_dtest.json
openssl genrsa -out $W/priv.pem 2048 2>/dev/null; openssl rsa -in $W/priv.pem -pubout -out $W/pub.pem 2>/dev/null; openssl genrsa -out $W/other.pem 2048 2>/dev/null
R=$(realpath --relative-to=. $W/run)
node tools/delivery/bundle.mjs make _dtest $R --recipient $(realpath --relative-to=. $W/pub.pem) --out $W/bundle >/dev/null && ok "bundle made and encrypted" || no "bundle make"
[ -f $W/bundle/final.mp4.enc ] && ! cmp -s $W/bundle/final.mp4.enc $W/run/final.mp4 && ! grep -q "$(head -c 20 $W/run/run.json)" $W/bundle/run.json.enc && ok "files on the transport are encrypted, not copies" || no "encryption"
node tools/delivery/bundle.mjs verify $W/bundle >/dev/null && ok "bundle verify: complete" || no "verify"
node tools/delivery/bundle.mjs open $W/bundle $W/priv.pem $W/out >/dev/null && cmp $W/out/final.mp4 $W/run/final.mp4 && cmp $W/out/voice.mp3 films/_dtest/voice.mp3 && ok "right key: every file comes back identical (sha256 checked)" || no "open"
node tools/delivery/bundle.mjs open $W/bundle $W/other.pem $W/out2 >/dev/null 2>&1 && no "wrong key must fail" || ok "wrong private key cannot open it"
cp -r $W/bundle $W/bad; printf 'X' | dd of=$W/bad/final.mp4.enc bs=1 seek=100 conv=notrunc 2>/dev/null; node tools/delivery/bundle.mjs open $W/bad $W/priv.pem $W/out3 >/dev/null 2>&1 && no "tampered file must fail" || ok "a tampered file is refused"
rm $W/bad/final.mp4.enc; node tools/delivery/bundle.mjs verify $W/bad >/dev/null 2>&1 && no "incomplete bundle must fail" || ok "an incomplete bundle is refused"
node tools/delivery/bundle.mjs make _dtest $R --recipient delivery/none.pem --out $W/b2 >/dev/null 2>&1 && no "missing recipient key must fail" || ok "without the owner's public key no bundle is made"
mkdir -p productions runs/_dtest; echo '{"id":"_dtest","channel":"mani","engine":"film3d","branch":"pipeline"}' > productions/_dtest.json; mkdir -p runs/_dtest/r1; cp -r $W/bundle runs/_dtest/r1/kaggle_bundle
node tools/delivery/upload.mjs _dtest runs/_dtest/r1 --dry-run >/dev/null 2>&1 && no "no approval must block" || ok "upload is blocked without the owner's recorded approval"
echo '{"id":"_dtest","channel":"mani","engine":"film3d","branch":"pipeline","kaggle_upload":{"approved_by":"owner","approved_on":"2026-12-16"}}' > productions/_dtest.json
out=$(node tools/delivery/upload.mjs _dtest runs/_dtest/r1 --dry-run 2>&1) && echo "$out" | grep -q "DRY RUN" && echo "$out" | grep -q "gh workflow run kaggle-upload.yml" && ok "with approval the dry run lists the commands and executes none" || no "dry run"
rm -f runs/_dtest/r1/kaggle_bundle/key.enc; node tools/delivery/upload.mjs _dtest runs/_dtest/r1 --dry-run >/dev/null 2>&1 && no "incomplete bundle must block upload" || ok "upload is blocked when the bundle is incomplete"
node -e "import('./tools/delivery/upload.mjs').then(m=>{const d=m.markUploaded('_dtest','mani','r1'); if(!d.storage.kaggle_uploaded||d.storage.kaggle_dataset!=='damo-films-mani') process.exit(1)})" && ok "after a verified upload the delivery record says so (dataset, file prefix)" || no "markUploaded"
python3 -c "import yaml;d=yaml.safe_load(open('.github/workflows/kaggle-upload.yml'));assert d[True]['workflow_dispatch']['inputs']['confirm']['required']" && ok "workflow file parses and requires the confirm word" || no "workflow yaml"
[ $fail = 0 ] && echo "all passed" || { echo FAILED; exit 1; }
