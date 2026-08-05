declare module '@echogarden/espeak-ng-emscripten' {
    const createModule: (moduleOverrides?: Record<string, unknown>) => Promise<unknown>;
    export default createModule;
}
