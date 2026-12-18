#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

import { ENTRY } from "./sentence.ts";

const DEFAULT_OUTPUT = "/output/entry.txt";
const MIN_LENGTH = 1;
const MAX_LENGTH = 199;

export function validateEntry(text: string): string {
  const length = Array.from(text).length;
  if (length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(
      `entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${length}`,
    );
  }
  if (text !== text.trimEnd()) {
    throw new Error("entry must not end with whitespace");
  }
  return text;
}

export function dedupeById<T extends { id: number }>(records: readonly T[]): T[] {
  const seen = new Set<number>();
  const kept: T[] = [];
  for (const record of records) {
    const id = record.id;
    if (seen.has(id)) continue;
    seen.add(id);
    kept.push(record);
  }
  return kept.sort((a, b) => a.id - b.id);
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function main(): Promise<void> {
  const outputPath = process.env.MAKEFUN_OUTPUT ?? DEFAULT_OUTPUT;
  const entry = validateEntry(ENTRY);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, entry, "utf8");
  console.error(`wrote ${entry.length} chars to ${outputPath}`);

  const raw = await readStdin();
  if (raw.trim() === "") return;

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("input must be a JSON array");
  }
  const cleaned = dedupeById(parsed as { id: number }[]);
  process.stdout.write(`${JSON.stringify(cleaned)}\n`);
}

const isEntryPoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntryPoint) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}