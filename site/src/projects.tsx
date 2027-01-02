import type { ReactNode } from 'react'
import Tariff from './components/Tariff'
import { BanditDemo, CiteDemo, CiteResults, GestureStage, LoadDemo, YogaDemo } from './components/Demos'

const GH = 'https://github.com/'
export type P = { id: string; name: string; tone: string; body: ReactNode; made: string; demoNote?: string; links: [string, string][]; demo: ReactNode }
export const PROJECTS: P[] = [
  {
    id: 'citeright', name: 'CiteRight', tone: 'ink', demo: <><CiteDemo /><CiteResults /></>,
    body: 'Small language models are very good at citing papers that don’t say what they claim. CiteRight checks each cited sentence against its source and throws out the ones that don’t hold up. Sometimes nothing survives, and then it just says “Not enough evidence.”',
    made: 'Generative AI, 2026. Qwen2.5-3B, LoRA, retrieval.',
    links: [['Code', GH + 'Sharankaranam/CiteRight-MSGAI-HS2026']],
  },
  {
    id: 'matching', name: 'Matching bandits', tone: 'paper', demo: <BanditDemo />,
    body: 'Who should go to which college, if you only find out how good a match is by trying it? This reproduces CombUCB1, then pushes it further: colleges with more than one seat, and rewards that depend on the whole group.',
    made: 'Online learning, 2026. Python notebooks.', demoNote: 'This small version runs in your browser.',
    links: [['Code and report', GH + 'sssstong55t-sudo/CombUCB1-for-Matching-Bandits']],
  },
  {
    id: 'voice', name: 'Voice and hands', tone: 'violet', demo: <GestureStage />,
    body: 'A toolkit for moving digital objects without a mouse. You point at something, say “move this there”, and it has to work out what “this” and “there” were.',
    made: 'Multimodal interaction, 2026. Python, computer vision, speech.',
    links: [['Code', GH + 'bohdanpotuzhnyi/JMCS_MMI_course_project']],
  },
  {
    id: 'tariff', name: 'Tariff scheduler', tone: 'amber', demo: <Tariff />,
    body: 'If electricity costs something different every 15 minutes, when do you charge the car? This works it out for the car, the heat pump and the laundry, without tripping the breaker.',
    made: 'Energy, 2026. Python, FastAPI, React.', demoNote: 'The prices are a simulated winter day, and the plan comes from its real scheduler.',
    links: [['Code', GH + 'Sharankaranam/Urban_Computing-2026']],
  },
  {
    id: 'load', name: 'Load manager', tone: 'tomato', demo: <LoadDemo />,
    body: '“Rate your stress from 1 to 10” is a strange thing to ask a person. Here you use words like drained or pressured, and it does the maths on what those words might mean before telling you to take something off your plate.',
    made: 'Fuzzy logic, 2026. Python, FastAPI, Next.js.', demoNote: 'The numbers here come from its real engine.',
    links: [['Code', GH + 'Sharankaranam/Computing-with-Words-CWW-Behavioral-Load-Manager']],
  },
  {
    id: 'yoga', name: 'Yoga trainer', tone: 'paper', demo: <YogaDemo />,
    body: 'A website that teaches five basic yoga poses, one step at a time, with a practice mode to follow along.',
    made: 'Web app, 2025. JavaScript.',
    links: [['Open the site', 'https://trailblazers-kare.github.io/'], ['Code', GH + 'Trailblazers-KARE/Trailblazers-KARE.github.io']],
  },
]

/** Smaller projects: a name, what it does, the code and a demo. */
export const MORE: { name: string; line: string; href: string; live: string }[] = [
  { name: 'Churn in words', line: 'Scores how likely a phone customer is to leave, and says why in plain sentences. Python, Streamlit.', href: GH + 'Sharankaranam/SSC_S2026_8', live: 'https://sscs20268.streamlit.app/' },
  { name: 'Swiss stopover finder', line: 'Ranks restaurants, hotels and restrooms in Bern by how tired, hungry or short of money you are. JavaScript.', href: GH + 'Sharankaranam/FSS-II-S2026', live: 'https://sharankaranam.github.io/FSS-II-S2026/' },
  { name: 'Traffic counter', line: 'Counts the vehicles that cross a line in a video. Python, YOLOv8.', href: GH + 'Sharankaranam/Traffic-Analysis-Using-YOLOV8', live: 'https://sharankaranam.github.io/Traffic-Analysis-Using-YOLOV8/' },
  { name: 'Hand sign reader', line: 'Reads letters and numbers signed in front of a webcam. Python, TensorFlow.', href: GH + 'Sharankaranam/Hand_gesture_recognitoin', live: 'https://sharankaranam.github.io/Hand_gesture_recognitoin/' },
]
