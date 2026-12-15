// Russian typography: binds short words to the next one with a non-breaking space,
// chains such as «и в» included. Only spaces change, never the words.
// Applied once to texts that come from data (cases), at the boundary.
const SHORT_WORD =
  /(?<![\p{L}\p{N}_-])(а|без|в|во|да|для|до|за|и|из|к|ко|между|на|над|не|ни|но|о|об|обо|от|перед|по|под|при|про|с|со|у|через)[ \t]+(?=\S)/giu;

export function typograph(text: string): string {
  return text.replace(SHORT_WORD, "$1 ");
}
