// next/dynamic for the demo: React.lazy with the optional loading element.

import { lazy, Suspense, type Attributes, type ComponentType, type ReactNode } from "react";

type Loader<P> = () => Promise<ComponentType<P> | { default: ComponentType<P> }>;

export default function dynamic<P extends object>(
  loader: Loader<P>,
  options: { loading?: () => ReactNode; ssr?: boolean } = {},
) {
  const Lazy = lazy(async () => {
    const loaded = await loader();
    return "default" in loaded ? (loaded as { default: ComponentType<P> }) : { default: loaded as ComponentType<P> };
  });
  function DynamicComponent(props: P) {
    return (
      <Suspense fallback={options.loading ? options.loading() : null}>
        <Lazy {...(props as P & Attributes)} />
      </Suspense>
    );
  }
  return DynamicComponent;
}
