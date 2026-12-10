import { getCore } from "./core";

const Core = getCore();

/** RFC connector backed by open-rfc instead of the SAP NW RFC SDK. */
export class OpenRFCSystemConnector extends Core.RFCSystemConnector {

    protected createClient(rfcClientArgs: any, cLangu: string, traceDir?: string): import("trm-core").RFCClient {
        return new Core.RFCClient(
            withCpicStreaming(rfcClientArgs),
            cLangu,
            traceDir,
            undefined,
            () => import("open-rfc")
        );
    }
}

/**
 * open-rfc refuses requests over 28,000 bytes unless CPIC streaming is enabled, while node-rfc
 * (the SAP NW RFC SDK) sends them with no extra setting. Enable streaming on direct (ashost)
 * connections, the only route open-rfc accepts it on, unless the connection already sets it.
 * See https://github.com/marianfoo/open-rfc/issues/55
 */
export function withCpicStreaming(rfcClientArgs: any): any {
    if (!rfcClientArgs?.ashost || rfcClientArgs.cpic_streaming !== undefined) {
        return rfcClientArgs;
    }
    return { ...rfcClientArgs, cpic_streaming: "enabled" };
}
