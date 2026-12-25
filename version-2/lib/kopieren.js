/** Instagram nimmt keinen vorbereiteten Text entgegen – also in die Zwischenablage. */
export async function kopiere(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
