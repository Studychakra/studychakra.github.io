// The rules of each exam, and where they come from. "ours" says plainly what the notice leaves open and how we handle it.
export const EXAMS = [
  {
    id: 'ossc-jea', name: 'OSSC Junior Executive Assistant', short: 'OSSC JEA', tone: 'red', rule: 'ossc', word: true,
    mins: 10, words: 400, wpm: 40, per: 8, max: 50, min: 20,
    line: 'Type all 400 words, then score at least 20 of 50 marks',
    rules: ['The test lasts 10 minutes and the passage has 400 words, which is 40 words a minute.', 'If you do not type all 400 words, you are disqualified.', 'You get 1 mark for every 8 words typed correctly, up to 50 marks.', 'You need at least 20 marks, which is 160 correct words.', 'The marks count for the merit list, together with the 70 marks of the computer application test.'],
    ours: 'The advertisement does not say how capitals and punctuation are treated. Here a word is correct only if it matches the passage exactly, and a missing word means you have not typed all 400.',
    src: 'OSSC advertisement 4718, 30 December 2026, clause 5(B)', url: 'https://www.ossc.gov.in/'
  },
  {
    id: 'odisha-courts', name: 'Odisha district courts Junior Typist', short: 'District courts', tone: 'plum', rule: 'finish',
    mins: 10, words: 400, wpm: 40,
    line: 'Type a 400-word passage in 10 minutes',
    rules: ['You get a written English passage of 400 words and type it on a computer in 10 minutes.', 'The minimum speed is 40 words a minute.'],
    ours: 'We did not find a rule on how mistakes are counted, so you see your mistakes here but they do not change the result. Read the advertisement of your district.',
    src: 'Odisha District and Civil Courts’ Judicial Staff Service rules, as on 1 June 2026', url: 'https://orissahighcourt.nic.in/uploads/rules/odcjs/consolidated.pdf'
  },
  {
    id: 'rrb-ntpc', name: 'RRB NTPC typing skill test', short: 'RRB NTPC', tone: 'leaf', rule: 'rrb', loop: true,
    mins: 10, words: 300, wpm: 30,
    line: 'Reach 30 words a minute after mistakes are taken off',
    rules: ['The test lasts 10 minutes. You must type the whole passage at least once, and at least 300 words.', 'If you finish early, type the passage again from the beginning.', 'Mistakes up to 5% of the words you typed are forgiven. Two half mistakes make one mistake.', 'Every other mistake takes away 10 words.', 'What is left, divided by 10 minutes, must be 30 words a minute or more in English.'],
    ours: 'The notice does not allow editing tools for correcting mistakes, and we could not confirm what that means for the backspace key. Practise with backspace turned off as well.',
    src: 'RRB instructions for the typing skill test, CEN 05/2024', url: 'https://www.rrbcdg.gov.in/uploads/2024/05-NTPCG/052024-CBTST_Instructions.pdf'
  },
  {
    id: 'ssc-chsl', name: 'SSC CHSL typing test (LDC and JSA)', short: 'SSC CHSL', tone: 'blue', rule: 'ssc', keys: 1750,
    mins: 10, wpm: 35, cats: [{ id: 'ur', name: 'Unreserved', limit: 7 }, { id: 'other', name: 'All other categories', limit: 10 }],
    line: 'Finish about 1,750 key presses with few mistakes',
    rules: ['The speed is 35 words a minute in English. SSC counts 5 key presses as a word, so 10 minutes is about 1,750 key presses.', 'Mistakes are counted as a percentage of the passage. Two half mistakes make one mistake.', 'For the 2025 exam the limit was 7% for unreserved candidates and 10% for the others.'],
    ours: 'SSC fixes the limit again for each exam, so it may change. Words you did not reach are counted here as left out.',
    src: 'SSC guidelines for evaluation of typing test scripts, and the CHSL 2025 result notice', url: 'https://ssc.nic.in/Downloads/portal/english/evaluation-dest-tt.pdf'
  },
  {
    id: 'ssc-cgl', name: 'SSC CGL data entry speed test', short: 'SSC CGL', tone: 'teal', rule: 'ssc', keys: 2000,
    mins: 15, wpm: 27, cats: [{ id: 'ur', name: 'Unreserved', limit: 20 }, { id: 'obc', name: 'OBC and EWS', limit: 25 }, { id: 'other', name: 'All other categories', limit: 30 }],
    line: 'Type about 2,000 key presses in 15 minutes',
    rules: ['The passage has about 2,000 key presses and the test lasts 15 minutes, which is 8,000 key presses an hour.', 'Mistakes may not be more than 20% for unreserved candidates, 25% for OBC and EWS, and 30% for the others.'],
    ours: 'These are the minimum standards. The final cut-off for some posts has been much stricter, 5% to 10% in 2025. Words you did not reach are counted here as left out.',
    src: 'SSC CGL 2026 notice', url: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf'
  },
  {
    id: 'own', name: 'Your own test', short: 'Own test', tone: 'blue', rule: 'net', loop: true, own: true,
    mins: 5, wpm: 40,
    line: 'Choose the time, the speed and the passage',
    rules: ['Choose from 1 to 15 minutes and any target speed. You can paste your own passage.', 'Each mistake takes away one word. Two half mistakes make one mistake.', 'If you finish the passage early, type it again from the beginning.']
  }
];
export const exam = id => EXAMS.find(e => e.id === id);
