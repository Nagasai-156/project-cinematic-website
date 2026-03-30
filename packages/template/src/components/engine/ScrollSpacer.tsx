interface Props {
  /** Total scroll height in vh units (e.g., 500 = 5x viewport) */
  totalHeight: number;
}

/** Creates the invisible scroll runway that drives the entire experience */
export function ScrollSpacer({ totalHeight }: Props) {
  return <div id="scroll-spacer" style={{ height: `${totalHeight}vh` }} />;
}
