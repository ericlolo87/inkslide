#!/usr/bin/env bash
set -uo pipefail
command -v import >/dev/null || { echo "sudo apt install imagemagick xdotool"; exit 1; }
mkdir -p packaging
W=$(xdotool search --name "InkSlide" | head -1)
xdotool windowactivate "$W"; sleep 1
xdotool windowsize "$W" 1600 900; sleep 1
import -window "$W" packaging/shot-1-home.png
echo "shot-1 完成；切到編輯器/放映再各跑一次 import 補 shot-2/3"
