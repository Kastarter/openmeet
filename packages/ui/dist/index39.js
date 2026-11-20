import { jsx } from "react/jsx-runtime";
//#region src/components/ThemeProvider/theme-script.tsx
function resolveThemeScriptDefaultTheme(defaultTheme) {
	if (defaultTheme === "dark") return "dark";
	return "light";
}
/**
* Generates inline script for SSR flash prevention
*
* Usage in Next.js App Router:
* ```tsx
* <script>{getThemeScript()}<\/script>
* ```
*
* Precedence: valid localStorage value > defaultTheme
*/
function getThemeScript(options = {}) {
	const { storageKey = "theme", defaultTheme = "light", attribute = "class" } = options;
	const resolvedDefaultTheme = resolveThemeScriptDefaultTheme(defaultTheme);
	const storageKeyLiteral = JSON.stringify(storageKey).replace(/</g, "\\u003c");
	const defaultThemeLiteral = JSON.stringify(resolvedDefaultTheme).replace(/</g, "\\u003c");
	const attributeLiteral = JSON.stringify(attribute).replace(/</g, "\\u003c");
	return `!function(){try{var e=localStorage.getItem(${storageKeyLiteral});var t=${defaultThemeLiteral};if(e==='dark'||e==='light')t=e;if(${attributeLiteral}==='class'){document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(t)}else document.documentElement.setAttribute(${attributeLiteral},t)}catch(e){}}()`;
}
/**
* ThemeScript component for SSR flash prevention
*
* Renders an inline script that runs before React hydrates to prevent
* flash of wrong theme. Place in <head> of your document.
*
* @example
* ```tsx
* // In Next.js layout.tsx
* <head>
*   <ThemeScript />
* </head>
* ```
*/
function ThemeScript({ storageKey = "theme", defaultTheme = "light", nonce } = {}) {
	return /* @__PURE__ */ jsx("script", {
		nonce,
		children: getThemeScript({
			storageKey,
			defaultTheme
		})
	});
}
//#endregion
export { ThemeScript, getThemeScript };

//# sourceMappingURL=index39.js.map