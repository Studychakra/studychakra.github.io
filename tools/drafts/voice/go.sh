#!/bin/sh
# speaks every text with the voices in $VOICES, four workers
P=/tmp/claude-0/s/439134525963/scratchpad/tts; export PYTHONPATH=$P/lib OMP_NUM_THREADS=1
for i in 0 1 2 3; do python3 /home/user/studychakra.github.io/tools/voice/make.py speak $P/kdir $P/list.json $P/sounds.json $P/work $i/4 > $P/kok/make.$i.txt 2>&1 & done; wait; echo "done $VOICES" >> $P/kok/made.txt
