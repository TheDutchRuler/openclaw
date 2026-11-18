type PairingCommandAuthParams = {
  channel: string;
  gatewayClientScopes?: readonly string[] | null;
  senderIsOwner?: boolean;
};

export type PairingCommandAuthState = {
  isInternalGatewayCaller: boolean;
  isMissingInternalPairingPrivilege: boolean;
  isMissingOwnerPrivilege: boolean;
  approvalCallerScopes?: readonly string[];
};

function isInternalGatewayPairingCaller(params: PairingCommandAuthParams): boolean {
  return params.channel === "webchat" || Array.isArray(params.gatewayClientScopes);
}

export function resolvePairingCommandAuthState(
  params: PairingCommandAuthParams,
): PairingCommandAuthState {
  const isInternalGatewayCaller = isInternalGatewayPairingCaller(params);
  if (!isInternalGatewayCaller) {
    return {
      isInternalGatewayCaller,
      isMissingInternalPairingPrivilege: false,
      isMissingOwnerPrivilege: params.senderIsOwner !== true,
      approvalCallerScopes: undefined,
    };
  }

  const approvalCallerScopes = Array.isArray(params.gatewayClientScopes)
    ? params.gatewayClientScopes
    : [];
  const isMissingInternalPairingPrivilege =
    !approvalCallerScopes.includes("operator.pairing") &&
    !approvalCallerScopes.includes("operator.admin");

  return {
    isInternalGatewayCaller,
    isMissingInternalPairingPrivilege,
    isMissingOwnerPrivilege: false,
    approvalCallerScopes,
  };
}

export function buildMissingPairingScopeReply(): { text: string } {
  return {
    text: "⚠️ This command requires operator.pairing for internal gateway callers.",
  };
}

export function buildMissingPairingOwnerReply(): { text: string } {
  return {
    text: "⚠️ /pair is owner-only.",
  };
}
