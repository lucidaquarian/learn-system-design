/* eslint-disable no-console */
const RED = '\u001b[31m';
const YELLOW = '\u001b[33m';
const GREEN = '\u001b[32m';
const DIM = '\u001b[2m';
const BOLD = '\u001b[1m';
const RESET = '\u001b[0m';

/**
 * Collects errors and warnings across a whole run so a validation pass reports
 * every problem at once rather than failing on the first one — the difference
 * between one fix cycle and twenty when a module worker is iterating.
 */
export class Report {
  private readonly errors: string[] = [];
  private readonly warnings: string[] = [];
  private current = '';

  section(name: string): void {
    this.current = name;
  }

  error(message: string): void {
    this.errors.push(this.current ? `${this.current}: ${message}` : message);
  }

  warn(message: string): void {
    this.warnings.push(this.current ? `${this.current}: ${message}` : message);
  }

  get errorCount(): number {
    return this.errors.length;
  }

  get warningCount(): number {
    return this.warnings.length;
  }

  /** Prints everything collected and returns the process exit code. */
  finish(label: string, extra?: string): number {
    for (const warning of this.warnings) console.log(`${YELLOW}warn${RESET}  ${warning}`);
    for (const error of this.errors) console.log(`${RED}error${RESET} ${error}`);
    if (extra) console.log(`${DIM}${extra}${RESET}`);

    if (this.errors.length > 0) {
      console.log(
        `\n${RED}${BOLD}FAIL ${label}${RESET} ${RED}${this.errors.length} error(s), ${this.warnings.length} warning(s)${RESET}`,
      );
      return 1;
    }
    console.log(
      `\n${GREEN}${BOLD}PASS ${label}${RESET}${DIM}${
        this.warnings.length ? ` (${this.warnings.length} warning(s))` : ''
      }${RESET}`,
    );
    return 0;
  }
}

export const heading = (text: string): void => console.log(`\n${BOLD}${text}${RESET}`);
export const info = (text: string): void => console.log(`${DIM}${text}${RESET}`);
export const step = (text: string): void => console.log(`${BOLD}==>${RESET} ${text}`);

/** Exported so other scripts colourise consistently without re-declaring codes. */
export const color = {
  red: (text: string) => `${RED}${text}${RESET}`,
  green: (text: string) => `${GREEN}${text}${RESET}`,
  yellow: (text: string) => `${YELLOW}${text}${RESET}`,
  bold: (text: string) => `${BOLD}${text}${RESET}`,
  dim: (text: string) => `${DIM}${text}${RESET}`,
};
