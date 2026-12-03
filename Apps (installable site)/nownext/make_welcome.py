#!/usr/bin/env python3
"""Record One Thing's spoken welcome: python3 'Apps (installable site)/nownext/make_welcome.py'

3 Dec 2026, Jerry, after seeing WhyGolf's spoken welcome ("kinda cool"), relayed by the Store Manager.
The words live in LINES below and in welcome.json; the page reads welcome.json, so change them here and
re-record. It uses shop/voicemaker.py's own build() and encode(), so the voice matches the store videos
(VOICE=elevenlabs is Jerry's voice, the standard: run it that way; without it Piper is used). It is audio for one screen,
not a store video, so it is not in shop/apps_data.js and does not appear in the video list."""
import os, sys, json, tempfile, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'shop'))
import voicemaker as vm

LINES = [
    "Welcome to One Thing.",
    "A long to-do list can feel like a wall.",
    "One Thing shows you just one small job at a time, with a timer and a big Done button.",
    "Everything stays on this phone. There is nothing to sign up for.",
    "First, tell it whose list this is. Then we will set up your day together.",
]

def main():
    model = vm.model_path() if vm.ENGINE != 'elevenlabs' else None
    with tempfile.TemporaryDirectory() as work:
        wav, cues = vm.build('nownext-welcome', LINES, model, work)
        m4a = os.path.join(HERE, 'welcome.m4a')
        vm.encode(wav, m4a)
    h = hashlib.sha1(open(m4a, 'rb').read()).hexdigest()[:8]
    json.dump({'lines': LINES, 'cues': [[c[0], c[1]] for c in cues], 'h': h},
              open(os.path.join(HERE, 'welcome.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('welcome.m4a %.1f s, %d lines' % (cues[-1][1], len(LINES)))

if __name__ == '__main__':
    main()
