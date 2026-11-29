set -e
H=~/h9; E=/opt/eval
mkdir -p $E/hidden/T9 && cp "$H"/utils.test.js $E/hidden/T9/
cp "$H"/T9.txt $E/prompts/
cp "$H"/run9.sh "$H"/batch9.sh $E/ && chmod +x $E/run9.sh $E/batch9.sh
grep -q 'T9)' $E/check.sh || sed -i 's/^  T6)$/  T9)\n    nt=$(asuser "ls test\/utils\/*.test.js 2>\/dev\/null | wc -l"); [ "$ntests" -gt 8 ] \&\& [ "$nt" -ge 6 ] || extra_ok=0\n    ;;\n  T6)/' $E/check.sh
cd $E/template && git tag -f baseline-T9 baseline-T8 >/dev/null
sed -n '/T9)/,/;;/p' $E/check.sh; git tag | tr '\n' ' '
