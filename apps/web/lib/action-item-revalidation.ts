import { revalidatePath } from "next/cache";

/** Every page that shows action items, plus the meeting's own pages. */
export function revalidateActionItemSurfaces(slug?: string) {
  revalidatePath("/");
  revalidatePath("/meetings");
  revalidatePath("/notes");
  revalidatePath("/todos");

  if (slug) {
    revalidatePath(`/m/${slug}`);
    revalidatePath(`/m/${slug}/notes`);
  }
}
