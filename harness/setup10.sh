set -e
H=~/h10; E=/opt/eval
mkdir -p $E/hidden/T10 && cp "$H"/hidden/*.test.js $E/hidden/T10/
cp "$H"/T10.txt $E/prompts/
cp "$H"/run10.sh "$H"/batch10.sh $E/ && chmod +x $E/run10.sh $E/batch10.sh
grep -q 'T10)' $E/check.sh || sed -i 's/^  T6)$/  T10)\n    nt=$(asuser "ls test\/shop\/*.test.js 2>\/dev\/null | wc -l"); [ "$nt" -ge 10 ] || extra_ok=0\n    ;;\n  T6)/' $E/check.sh
cd $E/template && git tag -f baseline-T10 baseline-T8 >/dev/null
sed -n '/T10)/,/;;/p' $E/check.sh; git tag | tr '\n' ' '
