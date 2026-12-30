"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

type Server = { id: number; name: string; kind: "stdio" | "http"; command: string; args: string; url: string; env: string };

let next = 3;

const splitArgs = (s: string) => s.match(/"[^"]*"|\S+/g)?.map((a) => a.replace(/^"|"$/g, "")) ?? [];
const envNames = (s: string) =>
  s
    .split(/[\s,]+/)
    .map((v) => v.trim().replace(/[^A-Za-z0-9_]/g, ""))
    .filter(Boolean);

export default function McpConfigGenerator() {
  const [servers, setServers] = useState<Server[]>([
    { id: 1, name: "filesystem", kind: "stdio", command: "npx", args: "-y @modelcontextprotocol/server-filesystem ./docs", url: "", env: "" },
    { id: 2, name: "docs-search", kind: "http", command: "", args: "", url: "https://example.com/mcp", env: "" },
  ]);

  const update = (id: number, patch: Partial<Server>) => setServers((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const config: Record<string, unknown> = {};
  const problems: string[] = [];
  for (const s of servers) {
    const key = s.name.trim();
    if (!key) {
      problems.push("A server has no name.");
      continue;
    }
    if (key in config) problems.push(`Two servers are named "${key}".`);
    const env = Object.fromEntries(envNames(s.env).map((v) => [v, `\${${v}}`]));
    if (s.kind === "stdio") {
      if (!s.command.trim()) problems.push(`"${key}" needs a command.`);
      config[key] = {
        command: s.command.trim(),
        ...(splitArgs(s.args).length ? { args: splitArgs(s.args) } : {}),
        ...(Object.keys(env).length ? { env } : {}),
      };
    } else {
      if (!/^https?:\/\//.test(s.url.trim())) problems.push(`"${key}" needs a URL that starts with https://.`);
      config[key] = {
        type: "http",
        url: s.url.trim(),
        ...(envNames(s.env).length ? { headers: { Authorization: `Bearer \${${envNames(s.env)[0]}}` } } : {}),
      };
    }
  }
  const text = JSON.stringify({ mcpServers: config }, null, 2) + "\n";

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        {servers.map((s) => (
          <fieldset key={s.id} className={styles.row}>
            <legend className={styles.srOnly}>Server {s.name || "without a name"}</legend>
            <div className={styles.rowGrid}>
              <label className={styles.field}>
                <span className={styles.label}>Name</span>
                <input className={styles.input} value={s.name} onChange={(e) => update(s.id, { name: e.target.value })} spellCheck={false} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Type</span>
                <select className={styles.select} value={s.kind} onChange={(e) => update(s.id, { kind: e.target.value as Server["kind"] })}>
                  <option value="stdio">Local (command)</option>
                  <option value="http">Remote (URL)</option>
                </select>
              </label>
            </div>
            {s.kind === "stdio" ? (
              <div className={styles.rowGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>Command</span>
                  <input className={styles.input} value={s.command} onChange={(e) => update(s.id, { command: e.target.value })} spellCheck={false} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>Arguments</span>
                  <input className={styles.input} value={s.args} onChange={(e) => update(s.id, { args: e.target.value })} spellCheck={false} />
                </label>
              </div>
            ) : (
              <label className={styles.field}>
                <span className={styles.label}>URL</span>
                <input className={styles.input} value={s.url} onChange={(e) => update(s.id, { url: e.target.value })} spellCheck={false} />
              </label>
            )}
            <label className={styles.field}>
              <span className={styles.label}>{s.kind === "stdio" ? "Environment variable names" : "Bearer token variable name (optional)"}</span>
              <input className={styles.input} value={s.env} placeholder="API_KEY" onChange={(e) => update(s.id, { env: e.target.value })} spellCheck={false} />
              <span className={styles.hint}>Names only. Each is written as ${"{NAME}"}, so the secret stays in your environment.</span>
            </label>
            <div className={styles.buttons}>
              <button type="button" className={styles.button} onClick={() => setServers((all) => all.filter((x) => x.id !== s.id))}>
                Remove
              </button>
            </div>
          </fieldset>
        ))}
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.button}
            onClick={() => setServers((all) => [...all, { id: next++, name: "", kind: "stdio", command: "", args: "", url: "", env: "" }])}
          >
            Add a server
          </button>
        </div>
      </form>
      <Output label=".mcp.json" text={text}>
        {problems.map((p) => (
          <p key={p} className={styles.warn}>
            {p}
          </p>
        ))}
      </Output>
    </div>
  );
}
