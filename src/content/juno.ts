/** What Ali’s AI co-pilot says in the game at /fly. Her reports on the work are in flight.ts. */
export const juno = {
  boot: (hour: number) => [
    `Good ${hour < 5 ? "evening" : hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}. I’m Juno, Ali’s co-pilot.`,
    "The sky is full of mess. Every orange jet is carrying a problem.",
  ],
  how: { mouse: "Steer with the mouse. I’ll lock on. Hold the button to fire.", touch: "Drag to steer. I’ll lock on and fire for you." },
  hit: ["That one hurt. Shields are holding.", "We’re hit. Keep moving.", "I felt that."],
  down: "Shields gone. Give me a second. There, they’re back.",
  boss: ["One left. It’s big.", "That’s the mess you came here with. Hit the four bright knots."],
  knot: ["One knot out.", "Two. It’s coming loose.", "Three. One more.", "That’s it. Watch."],
  end: ["Sorted. Fly through it.", "Clear sky. Ali would like a word about yours."],
};
