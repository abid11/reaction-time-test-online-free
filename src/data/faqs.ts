import { FaqItem } from '../types';

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'What is a good reaction time?',
    answer:
      'For a browser-based visual reaction time test, anything between 200 and 250 ms is considered solid and average-to-above-average. Scores under 200 ms are very fast and common among competitive gamers and athletes, while scores consistently around 150 to 175 ms put you near the top of tested populations on low-latency monitors.',
  },
  {
    question: 'What is the average human reaction time?',
    answer:
      'The average simple visual reaction time for adults is roughly 250 milliseconds (a quarter of a second) when measured in a web browser. Auditory cues average faster at around 170 ms, and touch stimuli typically fall between 150 and 190 ms because the sensory processing pathway is shorter than vision.',
  },
  {
    question: 'Why does my score feel slower on a phone or laptop?',
    answer:
      'Display refresh rate, wireless Bluetooth peripherals, touch digitizer polling, and browser rendering add between 15 and 70 ms of hardware overhead. A desktop gaming monitor at 144 Hz or 240 Hz with a wired mouse will usually measure noticeably faster than a 60 Hz laptop trackpad or smartphone screen.',
  },
  {
    question: 'How does the 5-round average and consistency score work?',
    answer:
      'Each full test consists of five valid rounds triggered after randomized delays so you cannot memorize the timing. After round five, we calculate your mean average, median (middle score to reduce single outlier impact), best single round, and consistency measured as standard deviation in milliseconds.',
  },
  {
    question: 'Can you actually improve your reaction time?',
    answer:
      'Yes. While genetics and age set a biological floor around 120–150 ms for pure visual reflexes, most people can shave 15 to 40 ms off their working average through better sleep, focused visual attention, short aim-training sessions, regular aerobic exercise, and reducing hardware input lag.',
  },
  {
    question: 'Is clicking or pressing the spacebar faster?',
    answer:
      'For most people they are within 5 to 15 ms of each other, though a mechanical keyboard switch or wired optical mouse with low debounce time often feels more predictable than a laptop trackpad. Use the Spacebar Only mode to isolate keyboard latency or compare both in your local history.',
  },
  {
    question: 'Is this reaction time test really free and private?',
    answer:
      'Yes. The test runs completely in your browser with no account, backend server, or API keys required. Your score history, sound preference, theme setting, and cookie choice stay locally inside your browser storage.',
  },
];
