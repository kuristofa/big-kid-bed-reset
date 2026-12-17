import raw from "../../content/v0.json";
import type { ContentFile } from "./content";

/** The active content file. Swap for an approved version when qualified reviewers sign off. */
export const CONTENT = raw as ContentFile;
