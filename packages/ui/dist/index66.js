"use client";
import { snapMinutes } from "./index64.js";
import * as React from "react";
//#region src/components/molecules/data/Calendar/_shared/use-drag.ts
var MIN_EVENT_HEIGHT = 96 / 4;
function yToTime(y, startHour, snapInterval, date) {
	const totalMinutes = y / 96 * 60 + startHour * 60;
	const snapped = Math.max(0, Math.min(1440, snapMinutes(totalMinutes, snapInterval)));
	const next = new Date(date);
	next.setHours(Math.floor(snapped / 60), snapped % 60, 0, 0);
	return next;
}
function getPointerColumnTarget(ownerDocument, clientX, clientY) {
	const elementFromPoint = ownerDocument.elementFromPoint;
	if (typeof elementFromPoint !== "function") return null;
	const target = elementFromPoint.call(ownerDocument, clientX, clientY)?.closest("[data-calendar-column-index][data-calendar-column-date]");
	if (!target) return null;
	const column = Number.parseInt(target.dataset.calendarColumnIndex ?? "", 10);
	const dateValue = target.dataset.calendarColumnDate;
	if (!Number.isFinite(column) || !dateValue) return null;
	const date = new Date(dateValue);
	if (Number.isNaN(date.getTime())) return null;
	return {
		column,
		date
	};
}
function useDrag({ snapInterval, startHour, onEventDrag, onEventResize, onEventCreate, events }) {
	const [dragState, setDragState] = React.useState(null);
	const handlePointerDown = React.useCallback((type, eventId, e, column, top, height, date) => {
		e.target.setPointerCapture?.(e.pointerId);
		setDragState({
			type,
			eventId,
			startY: e.clientY,
			startX: e.clientX,
			currentY: e.clientY,
			currentX: e.clientX,
			date,
			currentDate: date,
			column,
			currentColumn: column,
			originalTop: top,
			originalHeight: height
		});
	}, []);
	const handlePointerMove = React.useCallback((e) => {
		const { clientX, clientY } = e;
		const ownerDocument = e.currentTarget.ownerDocument;
		setDragState((prev) => {
			if (!prev) return null;
			const target = getPointerColumnTarget(ownerDocument, clientX, clientY);
			return {
				...prev,
				currentX: clientX,
				currentY: clientY,
				currentColumn: target?.column ?? prev.currentColumn,
				currentDate: target?.date ?? prev.currentDate
			};
		});
	}, []);
	const handlePointerUp = React.useCallback((e) => {
		if (!dragState) return;
		if (e) e.target?.releasePointerCapture?.(e.pointerId);
		const target = e ? getPointerColumnTarget(e.currentTarget.ownerDocument, e.clientX, e.clientY) : null;
		const currentDate = target?.date ?? dragState.currentDate;
		const currentColumn = target?.column ?? dragState.currentColumn;
		const deltaY = dragState.currentY - dragState.startY;
		const deltaX = dragState.currentX - dragState.startX;
		if (!(currentColumn !== dragState.column || Math.hypot(deltaX, deltaY) >= 2)) {
			setDragState(null);
			return;
		}
		if (dragState.type === "move" && dragState.eventId && onEventDrag) {
			const event = events.find((e) => e.id === dragState.eventId);
			if (event) {
				const start = yToTime(dragState.originalTop + deltaY, startHour, snapInterval, currentDate);
				const durationMs = dragState.originalHeight / 96 * 60 * 60 * 1e3;
				onEventDrag({
					event,
					start,
					end: new Date(start.getTime() + durationMs)
				});
			}
		} else if (dragState.type === "resize" && dragState.eventId && onEventResize) {
			const event = events.find((e) => e.id === dragState.eventId);
			if (event) {
				const newHeight = Math.max(MIN_EVENT_HEIGHT, dragState.originalHeight + deltaY);
				onEventResize({
					event,
					edge: "end",
					start: yToTime(dragState.originalTop, startHour, snapInterval, dragState.date),
					end: yToTime(dragState.originalTop + newHeight, startHour, snapInterval, dragState.date)
				});
			}
		} else if (dragState.type === "create" && onEventCreate) {
			const top = Math.min(dragState.originalTop, dragState.originalTop + deltaY);
			const bottom = Math.max(dragState.originalTop, dragState.originalTop + deltaY);
			const start = yToTime(top, startHour, snapInterval, currentDate);
			const end = yToTime(bottom, startHour, snapInterval, currentDate);
			if (end.getTime() > start.getTime()) onEventCreate({
				start,
				end
			});
		}
		setDragState(null);
	}, [
		dragState,
		events,
		onEventDrag,
		onEventResize,
		onEventCreate,
		startHour,
		snapInterval
	]);
	return {
		dragState,
		ghostPosition: React.useMemo(() => {
			if (!dragState) return null;
			const deltaY = dragState.currentY - dragState.startY;
			if (dragState.type === "move") return {
				top: dragState.originalTop + deltaY,
				height: dragState.originalHeight,
				column: dragState.currentColumn
			};
			if (dragState.type === "resize") return {
				top: dragState.originalTop,
				height: Math.max(MIN_EVENT_HEIGHT, dragState.originalHeight + deltaY),
				column: dragState.currentColumn
			};
			if (dragState.type === "create") return {
				top: Math.min(dragState.originalTop, dragState.originalTop + deltaY),
				height: Math.max(MIN_EVENT_HEIGHT, Math.abs(deltaY)),
				column: dragState.currentColumn
			};
			return null;
		}, [dragState]),
		isDragging: dragState !== null,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp
	};
}
//#endregion
export { useDrag };

//# sourceMappingURL=index66.js.map