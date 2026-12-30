#!/bin/sh
# Corta a narração nas pausas e põe cada frase na sua cena. Uso: sh voz.sh narracao.wav saida.mp4
# Trechos: início e fim no arquivo do AI Studio (tomada 3, tom uniforme, de 29/12/2026) entrada no vídeo, em ms (VOZ, em tempo.js), e ajuste de volume em dB, para as frases ficarem iguais.
# Os efeitos abaixam só enquanto há voz.
set -e; T=render/voz-tmp; rm -rf $T; mkdir -p $T; i=0
ffmpeg -loglevel error -y -i "$1" -af "highpass=f=70,loudnorm=I=-17:TP=-3,aresample=48000,aformat=channel_layouts=stereo" $T/toda.wav
for c in "0 3 7000 0" "3.18 5.56 11540 0" "5.62 8.96 18340 1.2" "8.98 13.7 23720 -0.5" "13.88 15.67 35640 -1.8"; do set -- $c "$2"
  d=$(awk "BEGIN{print $2-$1}"); f=$(awk "BEGIN{print $2-$1-0.12}")
  ffmpeg -loglevel error -y -ss $1 -t $d -i $T/toda.wav -af "volume=$4dB,afade=t=in:d=0.02,afade=t=out:st=$f:d=0.12,adelay=$3:all=1,apad=whole_dur=39.6,atrim=0:39.6" $T/$i.wav; i=$((i+1)); shift 4; set -- x "$1"; done
ffmpeg -loglevel error -y -i $T/0.wav -i $T/1.wav -i $T/2.wav -i $T/3.wav -i $T/4.wav -filter_complex "amix=5:normalize=0" $T/voz.wav
ffmpeg -loglevel error -y -i render/clique-completa.mp4 -vn -ar 48000 $T/fx.wav
ffmpeg -loglevel error -y -i render/clique-completa.mp4 -i $T/fx.wav -i $T/voz.wav -filter_complex "[2:a]asplit[v][k];[1:a][k]sidechaincompress=threshold=0.015:ratio=9:attack=15:release=250[f];[f][v]amix=2:normalize=0,alimiter=limit=0.72:level=0[m]" -map 0:v -map "[m]" -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$2"
rm -rf $T
