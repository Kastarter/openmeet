"use client";
import { useDrag } from "./index66.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/_shared/DragProvider.tsx
var DragContext = React.createContext(null);
function useDragContext() {
	return React.useContext(DragContext);
}
function DragProvider({ events, startHour, snapInterval, onEventDrag, onEventResize, onEventCreate, children }) {
	const { dragState, ghostPosition, isDragging, handlePointerDown, handlePointerMove, handlePointerUp } = useDrag({
		snapInterval,
		startHour,
		onEventDrag,
		onEventResize,
		onEventCreate,
		events
	});
	const contextValue = React.useMemo(() => ({
		isDragging,
		canCreate: Boolean(onEventCreate),
		canMove: Boolean(onEventDrag),
		canResize: Boolean(onEventResize),
		dragState,
		ghostPosition,
		onDragStart: handlePointerDown
	}), [
		isDragging,
		dragState,
		ghostPosition,
		handlePointerDown,
		onEventCreate,
		onEventDrag,
		onEventResize
	]);
	return /* @__PURE__ */ jsx(DragContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "drag-provider",
			onPointerMove: handlePointerMove,
			onPointerUp: handlePointerUp,
			onPointerCancel: handlePointerUp,
			className: "contents",
			children
		})
	});
}
DragProvider.displayName = "DragProvider";
//#endregion
export { DragProvider, useDragContext };

//# sourceMappingURL=index67.js.map