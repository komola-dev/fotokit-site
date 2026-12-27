"use client";

import { useEffect, useRef, useState } from "react";
import { createLayer, newId, REF, type Cell, type Layer, type LayerKind, type TableLayer } from "@/lib/layers";
import { useApp } from "../Providers";

export interface History<T> { change: (v: T, tag?: string) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean }

/** Отмена и повтор. Быстрые изменения с одинаковым tag (перетаскивание, набор текста) считаются одним шагом. */
export function useHistory<T>(value: T, onChange: (v: T) => void, key: string): History<T> {
  const all = useRef(new Map<string, { past: T[]; next: T[]; at: number; tag: string }>());
  const now = useRef(value);
  now.current = value;
  const [, render] = useState(0);
  let h = all.current.get(key);
  if (!h) all.current.set(key, (h = { past: [], next: [], at: 0, tag: "" }));
  const s = h;
  const go = (from: T[], to: T[]) => {
    if (!from.length) return;
    to.push(now.current);
    now.current = from.pop()!;
    s.at = 0;
    onChange(now.current);
    render((n) => n + 1);
  };
  return {
    change: (v, tag = "") => {
      if (!tag || tag !== s.tag || Date.now() - s.at > 800) s.past.push(now.current);
      s.tag = tag;
      if (s.past.length > 100) s.past.shift();
      s.at = Date.now();
      s.next = [];
      now.current = v;
      onChange(v);
    },
    undo: () => go(s.past, s.next),
    redo: () => go(s.next, s.past),
    canUndo: s.past.length > 0,
    canRedo: s.next.length > 0,
  };
}

/** Что сейчас правится прямо на листе: текст или ячейка таблицы. */
export type Editing = { id: string; cell?: Cell } | null;
const sameSpot = (a: Editing, b: Editing) => a?.id === b?.id && a?.cell?.[0] === b?.cell?.[0] && a?.cell?.[1] === b?.cell?.[1];

/** Управление слоями одной страницы: общее для листа и боковой панели. */
export function useLayers(all: Layer[], page: string, history: Pick<History<Layer[]>, "change" | "undo" | "redo" | "canUndo" | "canRedo">, photo: boolean) {
  const { t } = useApp();
  const latest = useRef(all);
  latest.current = all;
  const height = useRef(REF); // высоту листа сообщает LayerBoard
  const [selectedId, setSelected] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [cell, setCell] = useState<Cell>([0, 0]);
  const layers = all.filter((l) => l.page === page);
  const selected = layers.find((l) => l.id === selectedId) ?? null;
  const save = (list: Layer[], tag?: string) => { latest.current = list; history.change(list, tag); };
  const select = (id: string) => { setSelected(id); setEditing(null); if (id !== selectedId) setCell([0, 0]); };
  const append = (l: Layer) => { save([...latest.current, l]); select(l.id); };

  return {
    layers, selected, editing, cell, height, photo,
    select,
    edit: (e: Editing) => { setEditing(e); if (e?.cell) setCell(e.cell); },
    stopEdit: (mine: Editing) => setEditing((e) => (sameSpot(e, mine) ? null : e)),
    patch: (id: string, p: Partial<Layer>) => save(latest.current.map((l) => (l.id === id ? ({ ...l, ...p } as Layer) : l)), id + Object.keys(p)),
    add: (kind: LayerKind) => append(createLayer(kind, page, height.current, photo, { text: t("Ваш текст", "Your text"), column: t("Столбец", "Column") })),
    duplicate: (l: Layer) => append({ ...l, id: newId(), x: l.x + 25, y: l.y + 25 }),
    remove: (id: string) => save(latest.current.filter((l) => l.id !== id)),
    /** 1 — ближе к зрителю, -1 — дальше. */
    raise: (id: string, by: 1 | -1) => {
      const list = [...latest.current];
      const order = layers.map((l) => l.id);
      const other = order[order.indexOf(id) + by];
      if (!other) return;
      const a = list.findIndex((l) => l.id === id), b = list.findIndex((l) => l.id === other);
      [list[a], list[b]] = [list[b], list[a]];
      save(list);
    },
    undo: history.undo, redo: history.redo, canUndo: history.canUndo, canRedo: history.canRedo,
  };
}
export type LayerCtl = ReturnType<typeof useLayers>;

/** Ctrl+Z и Ctrl+Y, пока курсор не стоит в поле ввода. */
export function useUndoKeys(ctl: LayerCtl) {
  const now = useRef(ctl);
  now.current = ctl;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest?.("input, textarea, select")) return;
      const redo = e.code === "KeyY" || (e.code === "KeyZ" && e.shiftKey);
      if (!redo && e.code !== "KeyZ") return;
      e.preventDefault();
      if (redo) now.current.redo(); else now.current.undo();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
}

const insert = <T,>(list: T[], at: number, v: T) => [...list.slice(0, at), v, ...list.slice(at)];

/** Добавить или убрать строку либо столбец рядом с ячейкой, которую правили последней. */
export function changeTable(l: TableLayer, [r, c]: Cell, what: "row+" | "row-" | "col+" | "col-"): Partial<TableLayer> {
  if (what === "row+") return { cells: insert(l.cells, r + 1, l.cols.map(() => "")) };
  if (what === "row-") return { cells: l.cells.filter((_, i) => i !== r) };
  if (what === "col+") {
    const k = l.cols.length / (l.cols.length + 1);
    return { cells: l.cells.map((row) => insert(row, c + 1, "")), cols: insert(l.cols.map((v) => v * k), c + 1, 1 - k) };
  }
  const rest = 1 - l.cols[c];
  return { cells: l.cells.map((row) => row.filter((_, i) => i !== c)), cols: l.cols.filter((_, i) => i !== c).map((v) => v / rest) };
}
