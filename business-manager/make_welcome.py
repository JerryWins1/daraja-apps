#!/usr/bin/env python3
"""Record My Business Organizer's spoken welcome: VOICE=elevenlabs python3 business-manager/make_welcome.py

17 Dec 2026, Jerry: "start the spoken welcome" (docs/app-design.md §4). Two welcomes, because the app opens two ways:
welcome.json for My Business Organizer, welcome-qq.json for Quick Quote (?mode=quotes). The words live in LINES below
and in the json; change them here and re-record. Uses shop/voicemaker.py's own build() and encode(), so the voice is
the store videos' voice (VOICE=elevenlabs is Jerry's voice, the standard). Lines are written to read well in silence,
since a phone refuses sound until the person taps. Only Jerry can sign off how it sounds."""
import os, sys, json, tempfile, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'shop'))
import voicemaker as vm

WELCOMES = {
    'welcome': [
        "Welcome to My Business Organizer.",
        "It's your office in your truck: jobs, quotes, bills and receipts, all on your phone.",
        "In a hurry? Snap a receipt, or tap and talk. Sort it out tonight.",
        "Everything stays on this phone. There's nothing to sign up for.",
        "Answer a few quick questions, and it sets itself up for the way you work.",
    ],
    'welcome-qq': [
        "Welcome to Quick Quote.",
        "A priced quote in a minute, from your own price list.",
        "Describe the job and tap the lightning button. Your prices, every time.",
        "Offer three choices. The customer picks one and signs with a finger.",
        "Everything stays on this phone. Let's set up your prices.",
    ],
}

def main():
    model = vm.model_path() if vm.ENGINE != 'elevenlabs' else None
    for name, lines in WELCOMES.items():
        with tempfile.TemporaryDirectory() as work:
            wav, cues = vm.build('bizmgr-' + name, lines, model, work)
            m4a = os.path.join(HERE, name + '.m4a')
            vm.encode(wav, m4a)
        h = hashlib.sha1(open(m4a, 'rb').read()).hexdigest()[:8]
        json.dump({'lines': lines, 'cues': [[c[0], c[1]] for c in cues], 'h': h},
                  open(os.path.join(HERE, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print('%s.m4a %.1f s, %d lines' % (name, cues[-1][1], len(lines)))

if __name__ == '__main__':
    main()
