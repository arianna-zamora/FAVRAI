/* FAVR demonstration registry.
   To add a demonstration: copy the lesson's .html file into this demos/ folder, then add one object below.
   No other file needs to change. Fields:
     id          short unique id (letters, digits, hyphens)
     title       demonstration title
     path        relative path to the HTML file, e.g. 'demos/my-lesson.html'
     kicker      one-line context (curriculum position)
     objective   the lesson's stated objective or question
     purpose     concise overview (one or two sentences)
     favr        FAVR components it develops, e.g. ['F','V']
     env         instructional environment(s)
     time        length / parts
     safeguards  the lesson's built-in cognitive safeguards
     languages   languages offered
     materials   optional list of [label, relative path] for supporting files
     curriculum  optional exact lesson title in the 14-lesson sample map, to link the two */
window.FAVR_DEMOS = [
  { id: 'genai101', title: 'GenAI 101 · Session 4: How an LLM Works', path: 'demos/genai101-session4-how-an-llm-works.html',
    kicker: 'Curriculum · Generative AI 101 · FAVR unit', curriculum: 'Generative AI 101',
    objective: 'I can explain how an LLM creates text and predict when its output might be wrong.',
    purpose: 'Builds the foundational knowledge students need before they can judge AI output: how a large language model predicts text, and why “most likely” is not the same as “true.”',
    favr: ['F', 'V'], env: 'FC · No AI today', time: 'About 55 min · 6 parts',
    safeguards: 'Answers lock before notes and models appear; no timer; recall before reveal.',
    languages: 'English · Español · Português (Brasil)',
    materials: [['Slide deck (PDF export)', 'demos/materials/genai101-session4-slides.pdf']] },
  { id: 'paace', title: 'PAACE · Lesson 2, Session 2: Why Should I Trust This Website?', path: 'demos/paace-l2s2-website-discernment.html',
    kicker: 'Curriculum · RAVEN → PAACE · source verification', curriculum: 'PAACE',
    objective: 'I can use PAACE to decide whether a website has earned my trust for a specific claim, check one claim somewhere else, and explain how a chatbot builds an answer.',
    purpose: 'Students judge four real websites that answer one question, “Does a chatbot look up its answers?”, practicing website discernment on content learned in GenAI 101.',
    favr: ['V', 'F'], env: 'FC · No AI tools; AI is the subject', time: '7 parts',
    safeguards: 'Marks predicted before the think-aloud is revealed; first tries kept, never deleted.',
    languages: 'English · Español · Português (Brasil)',
    materials: [['Lesson plan (PDF)', 'demos/materials/paace-l2s2-lesson-plan.pdf'], ['Student work exemplar (PDF)', 'demos/materials/paace-l2s2-student-work-exemplar.pdf']] },
  { id: 'lesson3', title: 'Lesson 3 · Intentional AI Use: What Does This Task Actually Need?', path: 'demos/lesson3-intentional-ai.html',
    kicker: 'Curriculum · Intentional AI Use', curriculum: 'Intentional AI Use',
    objective: 'How do I decide whether AI will support the learning this task requires?',
    purpose: 'Separates the product a task asks for from the learning its objective requires, so students decide, phase by phase, where AI may help (green), may give feedback only (yellow), or must stay out (red).',
    favr: ['A', 'V'], env: 'FC · No AI today; students judge sample AI outputs', time: 'About 50 min · 8 parts',
    safeguards: 'Students write their own answer before any model is shown.',
    languages: 'English · Español · Português (Brasil)',
    materials: [] },
  { id: 'mystory', title: 'My Story, My Decisions', path: 'demos/my-story-my-decisions.html',
    kicker: 'Senior advisory · College essays · Own your thinking', curriculum: 'My Story, My Decisions',
    objective: 'Plan a college-essay response on your own, use AI only as an interviewer, and explain every sentence of the final essay.',
    purpose: 'Applies Plan → Monitor → Evaluate to a real 250-word college prompt. The plan locks before AI, a Coach Prompt limits AI to questions, and students accept, adapt or reject feedback with reasons before an authorship check.',
    favr: ['F', 'A', 'V', 'R'], env: 'FC → SC · AI levels shown per part', time: 'Self-paced · Reading & Notes + 8 parts + final essay',
    safeguards: 'Before-AI plan and first draft lock; exit ticket hides earlier work; authorship check from memory.',
    languages: 'English · Español · Português (Brasil)',
    materials: [['Reading & Notes packet (PDF)', 'demos/materials/my-story-my-decisions-reading-and-notes.pdf'], ['Student work exemplar (PDF)', 'demos/materials/my-story-my-decisions-student-work-exemplar.pdf']] }
];
