// Simulated teammates on a Space, so the canvas feels shared: their cursors
// move around the cards (canvas awareness), one of them works in a sheet
// (sheet awareness plus a real cell edit), and now and then one adds a sticky
// or answers a comment. Each beat that changes content plays once per visit
// (spaces().played), and everything stops when the Space is closed.

import { db } from "../db";
import { people, type PersonKey } from "../people";
import { MEETINGS } from "../story";
import { presenceColor } from "@/lib/spaces/shared";
import { cellKey, listSheets, mergeCellStyle, setCellInput } from "@/lib/spaces/sheet-model";
import { broadcastStateless, DEMO_ORIGIN, liveDoc, teammatePresence } from "./collab-registry";
import { spaces, spaceIdFor } from "./state";

type Point = { x: number; y: number };

interface Walker {
  /** Places the cursor wanders between, in canvas coordinates. */
  around: Point[];
  key: PersonKey;
}

function user(key: PersonKey) {
  const person = people[key];
  return { color: presenceColor(person.id), id: person.id, name: person.name, role: "edit" as const };
}

/** Runs one teammate's cursor: eases toward a target, pauses, picks the next. */
function walk(canvas: ReturnType<typeof teammatePresence>, walker: Walker, extra: () => Record<string, unknown>) {
  let position = { ...walker.around[0] };
  let target = walker.around[1] ?? position;
  let pauseUntil = 0;
  const viewport = { h: 900, w: 1440, x: position.x - 600, y: position.y - 400, zoom: 0.8 };
  const tick = () => {
    const now = Date.now();
    if (now < pauseUntil) {
      canvas.update({ cursor: { x: Math.round(position.x), y: Math.round(position.y) }, ...extra() });
      return;
    }
    const dx = target.x - position.x;
    const dy = target.y - position.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 6) {
      pauseUntil = now + 900 + Math.random() * 2600;
      const options = walker.around.filter((point) => point !== target);
      const next = options[Math.floor(Math.random() * options.length)] ?? target;
      target = { x: next.x + (Math.random() - 0.5) * 120, y: next.y + (Math.random() - 0.5) * 90 };
      return;
    }
    const stepSize = Math.min(distance, 18 + distance * 0.12);
    position = { x: position.x + (dx / distance) * stepSize, y: position.y + (dy / distance) * stepSize };
    canvas.update({ cursor: { x: Math.round(position.x), y: Math.round(position.y) }, viewport, ...extra() });
  };
  return tick;
}

function once(key: string) {
  const played = spaces().played;
  if (played[key]) return false;
  played[key] = true;
  db.commit();
  return true;
}

export function startTeammates(spaceId: string): () => void {
  const goNoGo = spaceIdFor(MEETINGS.goNoGo.id);
  const checkIn = spaceIdFor(MEETINGS.checkIn.id);
  if (spaceId !== goNoGo && spaceId !== checkIn) return () => undefined;

  const canvasName = `space:${spaceId}`;
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  const intervals: Array<ReturnType<typeof setInterval>> = [];
  const leaves: Array<() => void> = [];
  let stopped = false;
  const later = (ms: number, run: () => void) => {
    timers.push(setTimeout(() => !stopped && run(), ms));
  };

  if (spaceId === goNoGo) {
    // Priya browses the stickies and her onboarding flow.
    const priya = teammatePresence(canvasName);
    priya.set({ cursor: null, openItemId: null, user: user("priya"), viewport: null });
    leaves.push(() => priya.leave());
    const priyaTick = walk(priya, { around: [{ x: 1000, y: 650 }, { x: 240, y: 720 }, { x: 1200, y: 860 }, { x: 680, y: 700 }], key: "priya" }, () => ({}));

    // Omar works on the launch checklist: on the canvas he is "in" the sheet,
    // and inside it his selection shows on the sync fix row.
    const omar = teammatePresence(canvasName);
    let omarInSheet = false;
    omar.set({ cursor: null, openItemId: null, user: user("omar"), viewport: null });
    leaves.push(() => omar.leave());
    const omarTick = walk(omar, { around: [{ x: 560, y: 220 }, { x: 760, y: 300 }, { x: 180, y: 300 }, { x: 860, y: 180 }], key: "omar" }, () => ({ openItemId: omarInSheet ? "si_checklist" : null }));
    const sheetPresence = teammatePresence("item:si_checklist");
    sheetPresence.set({ user: user("omar") });
    leaves.push(() => sheetPresence.leave());

    later(400, () => {
      intervals.push(setInterval(priyaTick, 110));
      intervals.push(setInterval(omarTick, 130));
    });
    later(6000, () => {
      omarInSheet = true;
      sheetPresence.update({ sheetSel: { c1: 4, c2: 4, col: 4, r1: 1, r2: 1, row: 1, sheetId: "sheet-checklist" } });
    });

    // About 30 seconds in, the sync fix lands: Omar marks it done.
    later(30_000, () => {
      if (!once("omar-sync-done")) return;
      void liveDoc("item:si_checklist").then((doc) => {
        const sheet = listSheets(doc).find((entry) => entry.id === "sheet-checklist");
        if (!sheet || stopped) return;
        doc.transact(() => {
          setCellInput(sheet, 1, 4, "Done");
          setCellInput(sheet, 1, 5, "1");
          mergeCellStyle(sheet, 1, 4, { bg: "#DCFCE7", color: "#30A46C" });
        }, DEMO_ORIGIN);
        sheetPresence.update({ sheetSel: { c1: 5, c2: 5, col: 5, r1: 1, r2: 1, row: 1, sheetId: "sheet-checklist" } });
        const thread = spaces().threads.th_brief;
        if (thread) {
          thread.comments.push({ authorId: people.omar.id, body: "Merged. Load test still green at 870 ms. Marked it done on the checklist.", createdAt: Date.now(), id: `cm_omar_${Date.now()}`, mentions: [] });
          db.commit();
          broadcastStateless(canvasName, { itemId: thread.itemId, t: "comments" });
        }
      });
      later(9000, () => {
        omarInSheet = false;
        sheetPresence.update({ sheetSel: null });
      });
    });

    // A little later Priya adds a sticky next to the others.
    later(48_000, () => {
      if (!once("priya-sticky")) return;
      void liveDoc(canvasName).then((doc) => {
        const elements = doc.getMap<unknown>("elements");
        let maxZ = 0;
        elements.forEach((value) => {
          maxZ = Math.max(maxZ, Number((value as { z?: number }).z ?? 0));
        });
        doc.transact(() => {
          elements.set("el_sticky_beta", {
            color: "purple",
            createdBy: people.priya.id,
            h: 180,
            text: "Beta invite goes out Tuesday 9:00. 40 accounts.",
            type: "sticky",
            w: 180,
            x: 1336,
            y: 580,
            z: maxZ + 1,
          });
        }, DEMO_ORIGIN);
      });
    });
  }

  if (spaceId === checkIn) {
    // Sam keeps the staffing sheet open during the call.
    const sam = teammatePresence(canvasName);
    sam.set({ cursor: null, openItemId: "si_staffing", user: user("sam"), viewport: null });
    leaves.push(() => sam.leave());
    const samTick = walk(sam, { around: [{ x: 260, y: 300 }, { x: 420, y: 380 }, { x: 900, y: 200 }], key: "sam" }, () => ({ openItemId: "si_staffing" }));
    const staffing = teammatePresence("item:si_staffing");
    staffing.set({ sheetSel: { c1: 3, c2: 3, col: 3, r1: 4, r2: 5, row: 4, sheetId: "sheet-staffing" }, user: user("sam") });
    leaves.push(() => staffing.leave());
    later(400, () => intervals.push(setInterval(samTick, 120)));
    later(25_000, () => {
      if (!once("sam-staffing")) return;
      void liveDoc("item:si_staffing").then((doc) => {
        const sheet = listSheets(doc)[0];
        if (!sheet || stopped || sheet.cells.get(cellKey(4, 3))) return;
        doc.transact(() => setCellInput(sheet, 4, 3, "Omar Haddad"), DEMO_ORIGIN);
      });
    });
  }

  // Awareness expires after 30 s without an update; the walkers refresh it,
  // and this keeps paused people (and sheet selections) alive.
  return () => {
    stopped = true;
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    leaves.forEach((leave) => leave());
  };
}
