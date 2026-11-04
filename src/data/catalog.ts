import type { Category, Excuse, Tone } from "../types";
import { tones } from "../types";

// Complete, curated sentences keep every composition grammatical. IDs are permanent:
// append new reasons/frames; never reorder existing entries after publication.
const reasons: Record<
  Exclude<Category, "random">,
  { grounded: string[]; absurd: string[] }
> = {
  work: {
    grounded: [
      "I need to finish the handover before I can take on anything else.",
      "The document I need is still waiting for approval.",
      "I am working through two conflicting versions of the same brief.",
      "My current task needs a little more uninterrupted time.",
      "I need to double-check the numbers before sending the report.",
      "The project scope changed while I was updating the project scope.",
      "My laptop chose this exact moment to install an update.",
      "I am untangling an email thread that has become its own project.",
      "I need to find out which final version is actually final.",
      "The spreadsheet has a formula that needs some individual attention.",
    ],
    absurd: [
      "My calendar has achieved sentience and declined this meeting on my behalf.",
      "My out-of-office reply has started making some excellent points.",
      "My keyboard has unionized and we are still negotiating the space bar.",
      "The spreadsheet opened a spreadsheet to process its own feelings.",
      "I accidentally promoted my coffee to project manager.",
      "My productivity has moved to a remote cabin with no forwarding address.",
      "The office plant booked my focus time before I could.",
      "My to-do list has developed a complex side quest.",
      "My inbox is now legally classified as a small novel.",
      "The printer has requested a more meaningful professional relationship.",
    ],
  },
  meetings: {
    grounded: [
      "The previous call is running over its allotted time.",
      "I need the agenda before I can contribute anything useful.",
      "I have a conflicting commitment that was booked earlier.",
      "My microphone is picking up everything except my voice.",
      "I am finishing the notes from the meeting about the next meeting.",
      "The invite and the calendar disagree about the time zone.",
      "I need to restart the video app before joining.",
      "The meeting link is taking me to an empty room.",
      "I am waiting for the background noise to settle down.",
      "I can send a clearer update in writing this time.",
    ],
    absurd: [
      "My virtual background became more interesting than my actual foreground.",
      "The mute button and I are taking some time apart.",
      "My webcam has decided to pursue a career in still photography.",
      "I joined the waiting room and it asked me to take a number.",
      "My avatar is attending on my behalf and has strong opinions.",
      "The agenda has entered its experimental fiction era.",
      "My headphones are in a long-distance relationship with the Bluetooth.",
      "The meeting could have been an email, so I am waiting in my inbox.",
      "My calendar has booked a meeting to discuss my meeting attendance.",
      "The loading circle has hypnotized me into a more peaceful schedule.",
    ],
  },
  college: {
    grounded: [
      "The submission portal is rejecting the file format.",
      "I need to check the references before handing in the assignment.",
      "Our group is still combining the separate sections of the presentation.",
      "The lecture recording and my notes disagree on a key detail.",
      "I am waiting for access to the required reading.",
      "The library copy I need is already checked out.",
      "My draft needs another round of proofreading.",
      "I prepared for the chapter listed in the earlier syllabus.",
      "I need to export the slides again because the diagrams shifted.",
      "The timetable was updated after I planned my day.",
    ],
    absurd: [
      "My essay has become self-aware and is questioning its thesis.",
      "I accidentally studied the philosophical implications of studying.",
      "My notes are written in a dialect only yesterday-me understood.",
      "The bibliography is now longer than the assignment and wants top billing.",
      "My calculator has asked for a semester abroad.",
      "The group project has split into several independent nations.",
      "My highlighter ran out of optimism before it ran out of ink.",
      "I took a study break and it declared itself a gap year.",
      "The textbook has challenged me to explain myself first.",
      "My brain saved the material in a folder I cannot locate.",
    ],
  },
  family: {
    grounded: [
      "I promised to finish a few things at home first.",
      "I am waiting for a delivery that needs a signature.",
      "The grocery run is taking longer than I expected.",
      "I need to sort out the laundry before heading over.",
      "I have already started cooking something that needs watching.",
      "I am helping organize the photos from our last get-together.",
      "I need a quiet evening to catch up on household tasks.",
      "I am still finding the right replacement part for the shelf.",
      "I have a repair appointment during that time.",
      "I underestimated how long the kitchen cleanup would take.",
    ],
    absurd: [
      "The family group chat has assigned me a full-time fact-checking position.",
      "My houseplants have requested a family meeting.",
      "I started folding a fitted sheet and entered another dimension.",
      "The sofa and I have reached a very comfortable understanding.",
      "My fridge has asked me to stop opening it without a clear agenda.",
      "The laundry pile has applied for its own postal address.",
      "I am mediating a disagreement between two matching socks.",
      "My sourdough starter is going through a demanding creative phase.",
      "The remote control is playing hide-and-seek at a professional level.",
      "My cooking timer has become an abstract concept.",
    ],
  },
  social: {
    grounded: [
      "I have already committed to a quiet evening at home.",
      "I need to get an early start tomorrow.",
      "I have used up my plans budget for the week.",
      "I still need to finish a few things before tomorrow.",
      "I double-booked myself and need to honor the earlier plan.",
      "I would rather pick a day when I can stay a little longer.",
      "I am taking an evening to catch up on rest.",
      "The journey is taking longer than I allowed for.",
      "I have a prior commitment that I forgot to put in my calendar.",
      "I need a little more notice to make the timing work.",
    ],
    absurd: [
      "My social battery is charging with a cable nobody makes anymore.",
      "I have been personally selected by my blanket to stay in.",
      "My introvert subscription renewed automatically.",
      "My shoes and the outside world are experiencing creative differences.",
      "I am already emotionally in my pajamas.",
      "My couch has activated its extremely persuasive gravity setting.",
      "My book ended on a cliffhanger and I have contractual obligations.",
      "I have reached my monthly quota of saying “we should do this again.”",
      "My pet rock is performing a one-night-only stillness recital.",
      "I RSVP’d in a moment of optimism that no longer represents my brand.",
    ],
  },
  technology: {
    grounded: [
      "The software update needs another restart.",
      "My browser is restoring more tabs than I remember opening.",
      "The file is still syncing across devices.",
      "I need to reset the connection before trying again.",
      "The app saved my changes to a different folder.",
      "My password manager and the login form are not cooperating.",
      "The upload paused when the connection dropped.",
      "I am checking whether the backup actually completed.",
      "The adapter I brought does not fit this port.",
      "My device is low on space and needs a little housekeeping.",
    ],
    absurd: [
      "My Wi-Fi is connected to the concept of the internet.",
      "The cloud is experiencing some very local feelings.",
      "My code works, but only when nobody is observing it.",
      "I turned it off and on again, and it asked for more time off.",
      "My browser tabs have formed a small but ambitious civilization.",
      "The USB plug has discovered a fourth orientation.",
      "My rubber duck has escalated the issue to a larger duck.",
      "The progress bar is exploring a nonlinear relationship with time.",
      "My smart device is currently being rather philosophical.",
      "The cache has decided that the past was better.",
    ],
  },
};

const frames: Record<Tone, { before: string[]; after: string[] }> = {
  believable: {
    before: [
      "",
      "A quick heads-up: ",
      "Just to keep you updated: ",
      "Here is where things stand: ",
    ],
    after: [
      "",
      " Thanks for understanding.",
      " I will follow up when I can.",
      " I appreciate your patience.",
    ],
  },
  dramatic: {
    before: [
      "A plot twist of historic proportions: ",
      "Alas, the universe has spoken. ",
      "In a cruel turn of scheduling fate: ",
      "With the weight of a thousand unread emails: ",
    ],
    after: [
      "",
      " History will remember this inconvenience.",
      " Please respect my journey.",
      " The saga continues.",
    ],
  },
  corporate: {
    before: [
      "For visibility: ",
      "A quick bandwidth update: ",
      "To align expectations: ",
      "Flagging a dependency: ",
    ],
    after: [
      "",
      " Let us circle back once we have alignment.",
      " I suggest we take this offline.",
      " Thank you for your continued flexibility.",
    ],
  },
  ridiculous: {
    before: [
      "",
      "A perfectly reasonable explanation: ",
      "You are not going to believe this. ",
      "In my defense: ",
    ],
    after: [
      "",
      " I do not make the rules.",
      " Frankly, I am as surprised as you are.",
      " Please direct all questions to the universe.",
    ],
  },
  "passive-aggressive": {
    before: [
      "As previously hinted: ",
      "Per my last attempt at boundaries: ",
      "Just a friendly reminder: ",
      "Since we are apparently revisiting this: ",
    ],
    after: [
      "",
      " But by all means, add another calendar invite.",
      " I trust this provides sufficient context.",
      " Thank you in advance for reading this sentence.",
    ],
  },
};

export const catalog: Excuse[] = Object.entries(reasons).flatMap(
  ([category, group]) =>
    tones.flatMap((tone) =>
      (tone === "believable" || tone === "corporate"
        ? group.grounded
        : group.absurd
      ).flatMap((reason, r) =>
        frames[tone].before.flatMap((before, b) =>
          frames[tone].after.map((after, a) => ({
            id: `${category}.${tone}.${r}.${b}.${a}`,
            text: `${before}${reason}${after}`,
            category: category as Category,
            tone,
            source: "local" as const,
          })),
        ),
      ),
    ),
);

export const legendary: Excuse = {
  id: "legendary.1",
  text: "I was busy building an excuse generator. It won a hackathon. This is now technically professional development.",
  category: "technology",
  tone: "ridiculous",
  source: "local",
  legendary: true,
};
export const byId = new Map(
  [...catalog, legendary].map((excuse) => [excuse.id, excuse]),
);
export const initialExcuse = catalog[tones.indexOf("ridiculous") * 160];
