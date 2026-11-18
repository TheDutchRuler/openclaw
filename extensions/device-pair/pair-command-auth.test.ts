import { describe, expect, it } from "vitest";
import { resolvePairingCommandAuthState } from "./pair-command-auth.js";

describe("device-pair pairing command auth", () => {
  it("requires owner identity for non-gateway messaging channels", () => {
    expect(
      resolvePairingCommandAuthState({
        channel: "telegram",
        gatewayClientScopes: undefined,
        senderIsOwner: false,
      }),
    ).toEqual({
      isInternalGatewayCaller: false,
      isMissingInternalPairingPrivilege: false,
      isMissingOwnerPrivilege: true,
      approvalCallerScopes: undefined,
    });
    expect(
      resolvePairingCommandAuthState({
        channel: "telegram",
        gatewayClientScopes: undefined,
        senderIsOwner: true,
      }),
    ).toEqual({
      isInternalGatewayCaller: false,
      isMissingInternalPairingPrivilege: false,
      isMissingOwnerPrivilege: false,
      approvalCallerScopes: undefined,
    });
  });

  it("fails closed for webchat when scopes are absent", () => {
    expect(
      resolvePairingCommandAuthState({
        channel: "webchat",
        gatewayClientScopes: undefined,
      }),
    ).toEqual({
      isInternalGatewayCaller: true,
      isMissingInternalPairingPrivilege: true,
      isMissingOwnerPrivilege: false,
      approvalCallerScopes: [],
    });
  });

  it("accepts pairing and admin scopes for internal callers", () => {
    expect(
      resolvePairingCommandAuthState({
        channel: "webchat",
        gatewayClientScopes: ["operator.write", "operator.pairing"],
      }),
    ).toEqual({
      isInternalGatewayCaller: true,
      isMissingInternalPairingPrivilege: false,
      isMissingOwnerPrivilege: false,
      approvalCallerScopes: ["operator.write", "operator.pairing"],
    });
    expect(
      resolvePairingCommandAuthState({
        channel: "webchat",
        gatewayClientScopes: ["operator.admin"],
      }),
    ).toEqual({
      isInternalGatewayCaller: true,
      isMissingInternalPairingPrivilege: false,
      isMissingOwnerPrivilege: false,
      approvalCallerScopes: ["operator.admin"],
    });
  });
});
