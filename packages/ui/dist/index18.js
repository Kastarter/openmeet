import { Skeleton as Skeleton$1 } from "./index17.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/atoms/display/Skeleton/Skeleton.tsx
/**
* Skeleton with aria-hidden for accessibility.
* Wraps the ui/ primitive to add the aria attribute.
*/
function Skeleton(props) {
	return /* @__PURE__ */ jsx(Skeleton$1, {
		"data-slot": "skeleton",
		"aria-hidden": "true",
		...props
	});
}
Skeleton.displayName = "Skeleton";
//#endregion
export { Skeleton };

//# sourceMappingURL=index18.js.map