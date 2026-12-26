declare module "*.mjs" {
  export function renderWebManifest(hostHeader?: string): string;
  export function renderInstallPageHtml(
    template: string,
    opts?: { host?: string; url?: string },
  ): string;
  export const GROK_EXTENSIONS_SCRIPT_SRC: string;
  export function readGrokProjectId(): string;
  export function readGrokExtensionsEnabled(): boolean;
}
