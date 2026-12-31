import styles from "./CareerLoop.module.scss";

const STAGES = [
  { label: "Problem", body: "Someone describes what is going wrong, in their own words and rarely in product terms. The job starts by taking that seriously rather than translating it too early." },
  { label: "Understand", body: "Sit with the actual workflow — who touches it, where it breaks, and which parts are a person quietly compensating for the software." },
  { label: "Strategy", body: "Decide what is worth building and, more importantly, what is not. This is where the PRD gets written, and writing it is part of the role rather than someone else's handoff." },
  { label: "UX", body: "Design the thing against the real constraints: who is using it, on what, and under what pressure. Field tools and dashboards fail differently." },
  { label: "Technology", body: "Choose the stack for the problem rather than for the CV — and stay close enough to it to know when a design decision has quietly become an engineering one." },
  { label: "Build", body: "Implement the frontend. Owning both the design and the code means the compromises get made deliberately instead of discovered at integration." },
  { label: "Ship", body: "Get it in front of the people who described the problem, across whatever teams have to move for that to happen." },
  { label: "Learn", body: "Find out what it actually changed, which is usually not the thing that was predicted — and that answer becomes the next problem." },
];

/** How a piece of work goes, from the first complaint to the next one. */
export default function CareerLoop() {
  return (
    <ol className={styles.stages}>
      {STAGES.map((s) => (
        <li key={s.label}>
          <h3>{s.label}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
