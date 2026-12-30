"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export default function SkillGenerator() {
  const [name, setName] = useState("release-notes");
  const [does, setDoes] = useState("Writes release notes from merged pull requests.");
  const [when, setWhen] = useState("the user asks for release notes or a changelog from merged pull requests");
  const [steps, setSteps] = useState("Group changes by user impact\nWrite one plain line each\nFlag breaking changes first");
  const [avoid, setAvoid] = useState("");

  const n = name.trim();
  const description = `${does.trim()}${when.trim() ? ` Use when ${when.trim().replace(/\.$/, "")}.` : ""}`.trim();
  const title = n
    .split("-")
    .filter(Boolean)
    .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");
  const stepLines = steps
    .split("\n")
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
  const avoidLines = avoid
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const problems: string[] = [];
  if (!n) problems.push("The name is empty.");
  else if (!NAME_RE.test(n)) problems.push("The name can use only lowercase letters, numbers and single hyphens.");
  if (n.length > 64) problems.push(`The name is ${n.length} characters; the limit is 64.`);
  if (!does.trim()) problems.push("Say what the skill does: Claude picks skills by their description.");
  if (!when.trim()) problems.push("Say when to use it, in the words a person would type.");
  if (description.length > 1024) problems.push(`The description is ${description.length} characters; the limit is 1,024.`);

  const text = `---
name: ${n || "my-skill"}
description: ${JSON.stringify(description)}
---

# ${title || "My skill"}

## Steps
${stepLines.length ? stepLines.map((s, i) => `${i + 1}. ${s}.`).join("\n") : "1. Describe the first step."}
${avoidLines.length ? `\n## Do not\n${avoidLines.map((a) => `- ${a}`).join("\n")}\n` : ""}`;

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label className={styles.field}>
          <span className={styles.label}>Skill name</span>
          <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} spellCheck={false} />
          <span className={styles.hint}>Lowercase, hyphens, up to 64 characters. Name the folder the same.</span>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>What it does</span>
          <input className={styles.input} value={does} onChange={(e) => setDoes(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Use when…</span>
          <textarea className={styles.textarea} value={when} onChange={(e) => setWhen(e.target.value)} />
          <span className={styles.hint}>
            {description.length} of 1,024 characters in the description.
          </span>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Steps, one per line</span>
          <textarea className={styles.textarea} value={steps} onChange={(e) => setSteps(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Things to avoid, one per line (optional)</span>
          <textarea className={styles.textarea} value={avoid} onChange={(e) => setAvoid(e.target.value)} />
        </label>
      </form>
      <Output label="SKILL.md" text={text}>
        {problems.length ? (
          problems.map((p) => (
            <p key={p} className={styles.warn}>
              {p}
            </p>
          ))
        ) : (
          <p className={styles.ok}>Name and description pass the Agent Skills rules.</p>
        )}
      </Output>
    </div>
  );
}
