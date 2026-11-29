set -e
H=~/h3; E=/opt/eval
mkdir -p $E/hidden/T8 && cp "$H"/loyalty.test.js $E/hidden/T8/
cp "$H"/T8.txt "$H"/T8b.txt $E/prompts/
cp "$H"/run8.sh $E/ && chmod +x $E/run8.sh
sed -i 's/T4|T7)/T4|T7|T8)/' $E/check.sh
grep -q 'run8.sh' $E/run.sh || sed -i '/^E=\/opt\/eval$/i [ "$task" = T8 ] \&\& exec /opt/eval/run8.sh "$tool" "$n"' $E/run.sh
cd $E/template && git tag -f baseline-T8 baseline-T7 >/dev/null
grep -n "T8" $E/run.sh $E/check.sh | head; git tag | tr '\n' ' '
