import { ButtonGroup as ButtonGroup$1, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants as buttonGroupVariants$1 } from "./index8.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/atoms/buttons/ButtonGroup/ButtonGroup.tsx
function buttonGroupVariants({ shape = "round", ...variants } = {}) {
	return buttonGroupVariants$1({
		...variants,
		shape
	});
}
function ButtonGroup({ shape = "round", ...props }) {
	return /* @__PURE__ */ jsx(ButtonGroup$1, {
		"data-slot": "button-group",
		shape,
		...props
	});
}
ButtonGroup.displayName = "ButtonGroup";
/**
* ButtonGroup component with dot notation for compound parts.
*
* @example
* ```tsx
* <ButtonGroup aria-label="Text formatting">
*   <Button>Button 1</Button>
*   <ButtonGroup.Separator />
*   <Button>Button 2</Button>
* </ButtonGroup>
* ```
*/
var ButtonGroupCompound = Object.assign(ButtonGroup, {
	Root: ButtonGroup,
	Separator: ButtonGroupSeparator,
	Text: ButtonGroupText
});
//#endregion
export { ButtonGroupCompound, buttonGroupVariants };

//# sourceMappingURL=index9.js.map